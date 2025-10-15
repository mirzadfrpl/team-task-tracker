<?php
namespace App;

use Model\JsonDB;
use Util\AuthMiddleware;
use Firebase\JWT\JWT;

class AuthController {
    private $db;
    
    // Aktifkan mode debug untuk bypass password_verify()
    private $DEBUG_MODE = true; 
    private $DEBUG_PASSWORD = 'password123'; 

    public function __construct() {
        $this->db = new JsonDB();
    }

    public function login() {
        $data = json_decode(file_get_contents("php://input"), true);
        $username = $data['username'] ?? '';
        $password = $data['password'] ?? '';

        $users = $this->db->read('users');
        
        // Cari user berdasarkan username
        $user = array_filter($users, fn($u) => $u['username'] === $username);
        $user = reset($user); // Ambil elemen pertama

        // --- LOGIKA VERIFIKASI ---
        $loginSuccess = false;

        if ($user) {
            if ($this->DEBUG_MODE) {
                // DEBUG MODE: Langsung cek apakah password sesuai dengan DEBUG_PASSWORD
                if ($password === $this->DEBUG_PASSWORD) {
                    $loginSuccess = true;
                }
            } else {
                // PRODUCTION/NORMAL MODE: Gunakan password_verify (membutuhkan hash yang benar)
                if (password_verify($password, $user['password_hash'])) {
                    $loginSuccess = true;
                }
            }
        }

        if (!$loginSuccess) {
            http_response_code(401);
            echo json_encode(['message' => 'Username atau password salah.']);
            return;
        }

        // --- JIKA LOGIN BERHASIL ---
        
        // Buat JWT Token
        $secretKey = AuthMiddleware::getSecretKey();
        $issuedAt = time();
        $expirationTime = $issuedAt + 3600; // Token berlaku 1 jam
        $payload = [
            'iat'  => $issuedAt,
            'exp'  => $expirationTime,
            'user_id' => $user['id']
        ];
        
        $jwt = JWT::encode($payload, $secretKey, 'HS256');

        http_response_code(200);
        echo json_encode(['token' => $jwt, 'user' => ['username' => $username]]);
    }
}
