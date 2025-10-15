<?php
namespace App;

use Model\JsonDB;

class MetricController {
    private $db;

    public function __construct() {
        $this->db = new JsonDB();
    }

    // GET /api/metrics
    public function index() {
        $tasks = $this->db->read('tasks');
        
        $totalTasks = count($tasks);
        $inProgress = 0;
        $completed = 0;
        $notStarted = 0;
        $tasksByUser = [];
        
        // Loop untuk menghitung metrik
        foreach ($tasks as $task) {
            $status = $task['status'];
            $assignedTo = $task['assigned_to'];
            
            // Hitungan Status
            if ($status === 'Sedang Dikerjakan') {
                $inProgress++;
            } elseif ($status === 'Selesai') {
                $completed++;
            } else {
                $notStarted++;
            }
            
            // Hitungan Tasks per Anggota Tim
            if (!isset($tasksByUser[$assignedTo])) {
                $tasksByUser[$assignedTo] = [
                    'total' => 0,
                    'completed' => 0,
                    'in_progress' => 0
                ];
            }
            $tasksByUser[$assignedTo]['total']++;
            if ($status === 'Selesai') {
                $tasksByUser[$assignedTo]['completed']++;
            }
            if ($status === 'Sedang Dikerjakan') {
                $tasksByUser[$assignedTo]['in_progress']++;
            }
        }
        
        $metrics = [
            'total_tasks' => $totalTasks,
            'status_summary' => [
                'in_progress' => $inProgress,
                'completed' => $completed,
                'not_started' => $notStarted,
            ],
            // Data aktivitas tim (bisa digunakan untuk chart "Siapa Paling Aktif")
            'team_activity' => $tasksByUser, 
            // Tambahkan metrik lain jika diperlukan, seperti rata-rata waktu penyelesaian
        ];

        http_response_code(200);
        echo json_encode($metrics);
    }
}