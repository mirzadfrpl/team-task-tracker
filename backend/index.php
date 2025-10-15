<?php
// index.php

// -----------------------------------------------------------
// 1. Setup Awal dan Autoloading
// -----------------------------------------------------------
require 'vendor/autoload.php';

use App\AuthController;
use App\TaskController;
use App\MetricController;
use Util\AuthMiddleware;

// -----------------------------------------------------------
// 2. Header CORS dan MIME Type
// -----------------------------------------------------------

// Izinkan akses dari semua origin (*) - Ganti dengan domain frontend saat deployment!
header("Access-Control-Allow-Origin: *"); 
// Izinkan metode HTTP yang digunakan
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
// Izinkan header yang dikirim (penting untuk Authorization header)
header("Access-Control-Allow-Headers: Content-Type, Authorization");
// Tetapkan tipe konten respons sebagai JSON
header("Content-Type: application/json");

// Handle OPTIONS request (CORS Preflight)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// -----------------------------------------------------------
// 3. Routing Dasar
// -----------------------------------------------------------

$method = $_SERVER['REQUEST_METHOD'];
// Ambil path URI dan hapus slash di awal/akhir
$requestUri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$pathSegments = explode('/', trim($requestUri, '/'));

$controller = null;
$action = null;
$resourceId = null; // Untuk menangkap ID (misalnya tasks/1)

// Ambil path setelah /api/
$apiPath = array_slice($pathSegments, array_search('api', $pathSegments) + 1);
$resource = $apiPath[0] ?? '';
$resourceId = $apiPath[1] ?? null;

// --- ROUTING LOGIC ---

if ($resource === 'login' && $method === 'POST') {
    // PUBLIC ROUTE: Login
    $controller = new AuthController();
    $action = 'login';
} 
// Rute yang membutuhkan Autentikasi
else if ($resource === 'tasks') {
    // MIDDLEWARE: Cek Token JWT sebelum memproses
    AuthMiddleware::checkAuth(); 
    
    $controller = new TaskController();
    
    if ($resourceId === null) {
        // /api/tasks
        if ($method === 'GET') {
            $action = 'index'; // Mendapatkan daftar tasks
        } elseif ($method === 'POST') {
            $action = 'store'; // Membuat task baru
        }
    } else {
        // /api/tasks/{id}
        if ($method === 'GET') {
            $action = 'show'; // Mendapatkan detail task
        } elseif ($method === 'PUT') {
            $action = 'update'; // Memperbarui task
        } elseif ($method === 'DELETE') {
            $action = 'destroy'; // Menghapus task (perlu implementasi di TaskController)
        }
    }
}
else if ($resource === 'metrics' && $method === 'GET') {
    // MIDDLEWARE: Cek Token JWT sebelum memproses
    AuthMiddleware::checkAuth(); 
    
    // /api/metrics
    $controller = new MetricController();
    $action = 'index'; // Mendapatkan data dashboard
}
else if (empty($resource) || $resource === 'index.php') {
    // Root API
    http_response_code(200);
    echo json_encode(['message' => 'Team Task Tracker API. Ready.']);
    exit();
}
else {
    // 404: Endpoint tidak ditemukan
    http_response_code(404);
    echo json_encode(['error' => 'Endpoint tidak ditemukan.']);
    exit();
}

// -----------------------------------------------------------
// 4. Eksekusi Controller
// -----------------------------------------------------------

if ($controller && $action) {
    if (in_array($action, ['show', 'update', 'destroy'])) {
        // Jika action membutuhkan ID, lemparkan ID sebagai parameter
        call_user_func([$controller, $action], $resourceId);
    } else {
        // Panggil action tanpa parameter ID
        call_user_func([$controller, $action]);
    }
} else {
    // 405: Metode tidak diizinkan
    http_response_code(405);
    echo json_encode(['error' => 'Metode ' . $method . ' tidak diizinkan pada rute ini.']);
}