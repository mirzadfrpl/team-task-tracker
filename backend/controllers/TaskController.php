<?php
namespace App;

use Model\JsonDB;

class TaskController {
    private $db;

    public function __construct() {
        $this->db = new JsonDB();
    }

    // GET /api/tasks - Mendapatkan daftar semua tugas (sudah ada sebelumnya)
    public function index() {
        $tasks = $this->db->read('tasks');
        
        // Menerapkan Filter Status (misalnya: ?status=Sedang Dikerjakan)
        $statusFilter = $_GET['status'] ?? null;
        if ($statusFilter) {
            $tasks = array_filter($tasks, fn($t) => $t['status'] === $statusFilter);
        }

        http_response_code(200);
        echo json_encode(array_values($tasks)); 
    }

    // POST /api/tasks - Membuat tugas baru (sudah ada sebelumnya)
    public function store() {
        $data = json_decode(file_get_contents("php://input"), true);

        if (empty($data['title']) || empty($data['assigned_to'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Title dan Assigned To wajib diisi.']);
            return;
        }

        $tasks = $this->db->read('tasks');
        // ID baru harus berupa integer
        $newId = (count($tasks) > 0) ? max(array_column($tasks, 'id')) + 1 : 1; 
        $timestamp = date('Y-m-d H:i:s');

        $newTask = [
            'id' => $newId,
            'title' => $data['title'],
            'assigned_to' => $data['assigned_to'],
            'status' => 'Belum Dimulai',
            'date_created' => $timestamp,
            'start_date' => $data['start_date'] ?? null,
            'due_date' => $data['due_date'] ?? null,
        ];

        $tasks[] = $newTask;

        if ($this->db->write('tasks', $tasks)) {
            $this->createLog($newId, "Tugas baru dibuat dengan status: Belum Dimulai");

            http_response_code(201);
            echo json_encode(['message' => 'Task created successfully', 'task' => $newTask]);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'Gagal menyimpan data tugas.']);
        }
    }
    
    // --- FUNGSI BARU UNTUK CRUD DETAIL ---

    // GET /api/tasks/{id} - Mendapatkan detail tugas
    public function show($id) {
        $id = (int) $id;
        $tasks = $this->db->read('tasks');
        
        $task = array_filter($tasks, fn($t) => $t['id'] === $id);
        $task = reset($task); // Ambil elemen pertama (atau false jika kosong)

        if (!$task) {
            http_response_code(404);
            echo json_encode(['error' => "Task dengan ID $id tidak ditemukan."]);
            return;
        }

        // Cari Logs terkait
        $logs = $this->db->read('task_logs');
        $taskLogs = array_filter($logs, fn($l) => $l['task_id'] === $id);
        
        http_response_code(200);
        echo json_encode([
            'task' => $task,
            'logs' => array_values($taskLogs) // Kembalikan log terkait
        ]);
    }

    // PUT /api/tasks/{id} - Memperbarui tugas
    public function update($id) {
        $id = (int) $id;
        $data = json_decode(file_get_contents("php://input"), true);
        $tasks = $this->db->read('tasks');
        $updated = false;
        
        foreach ($tasks as $key => $task) {
            if ($task['id'] === $id) {
                $oldStatus = $task['status'];
                
                // Update fields yang diizinkan
                $tasks[$key]['title'] = $data['title'] ?? $task['title'];
                $tasks[$key]['assigned_to'] = $data['assigned_to'] ?? $task['assigned_to'];
                $tasks[$key]['start_date'] = $data['start_date'] ?? $task['start_date'];
                $tasks[$key]['due_date'] = $data['due_date'] ?? $task['due_date'];

                // Update Status (dan catat Log jika status berubah)
                if (isset($data['status']) && $data['status'] !== $oldStatus) {
                    $validStatus = ['Belum Dimulai', 'Sedang Dikerjakan', 'Selesai'];
                    if (in_array($data['status'], $validStatus)) {
                        $tasks[$key]['status'] = $data['status'];
                        $this->createLog($id, "Status diubah dari '{$oldStatus}' menjadi '{$data['status']}'");
                    }
                }
                
                $updated = true;
                $updatedTask = $tasks[$key];
                break;
            }
        }

        if (!$updated) {
            http_response_code(404);
            echo json_encode(['error' => "Task dengan ID $id tidak ditemukan."]);
            return;
        }

        if ($this->db->write('tasks', $tasks)) {
            http_response_code(200);
            echo json_encode(['message' => 'Task updated successfully', 'task' => $updatedTask]);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'Gagal menyimpan perubahan tugas.']);
        }
    }

    // DELETE /api/tasks/{id} - Menghapus tugas
    public function destroy($id) {
        $id = (int) $id;
        $tasks = $this->db->read('tasks');
        $initialCount = count($tasks);

        // Filter task yang TIDAK memiliki ID yang ingin dihapus
        $tasks = array_filter($tasks, fn($t) => $t['id'] !== $id);

        if (count($tasks) === $initialCount) {
            http_response_code(404);
            echo json_encode(['error' => "Task dengan ID $id tidak ditemukan."]);
            return;
        }

        // Hapus Log terkait
        $logs = $this->db->read('task_logs');
        $logs = array_filter($logs, fn($l) => $l['task_id'] !== $id);
        $this->db->write('task_logs', array_values($logs)); // Simpan log yang tersisa

        // Simpan Task yang tersisa
        if ($this->db->write('tasks', array_values($tasks))) {
            $this->createLog(0, "Task dengan ID: $id telah dihapus oleh Project Manager."); // Log penghapusan umum
            http_response_code(204); // No Content
            // Tidak mengembalikan body untuk 204
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'Gagal menghapus tugas.']);
        }
    }


    /**
     * Metode pembantu untuk mencatat log.
     */
    private function createLog(int $taskId, string $action) {
        $logs = $this->db->read('task_logs');
        // ID Log baru, dimulai dari 101 jika tasks.json kosong
        $newLogId = (count($logs) > 0) ? max(array_column($logs, 'log_id')) + 1 : 101; 

        $newLog = [
            'log_id' => $newLogId,
            'task_id' => $taskId,
            'action' => $action,
            'timestamp' => date('Y-m-d H:i:s'),
            'user' => 'Project Manager'
        ];

        $logs[] = $newLog;
        $this->db->write('task_logs', $logs);
    }
}