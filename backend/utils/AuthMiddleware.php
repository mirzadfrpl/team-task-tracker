<?php
namespace Util;

use Firebase\JWT\JWT;
use Firebase\JWT\Key;

class AuthMiddleware {
    private static $secretKey = 'YOUR_SUPER_SECRET_KEY_HERE'; // Ganti!

    public static function checkAuth() {
        $headers = getallheaders();
        $authHeader = $headers['Authorization'] ?? '';

        if (empty($authHeader) || !preg_match('/Bearer\s(\S+)/', $authHeader, $matches)) {
            self::respondError(401, "Akses ditolak: Token tidak ditemukan.");
            exit();
        }

        $jwt = $matches[1];
        try {
            // Decoding token
            JWT::decode($jwt, new Key(self::$secretKey, 'HS256'));
            // Jika berhasil decode, lanjutkan eksekusi controller
            return true;
        } catch (\Exception $e) {
            self::respondError(401, "Token tidak valid: " . $e->getMessage());
            exit();
        }
    }

    private static function respondError(int $statusCode, string $message) {
        http_response_code($statusCode);
        header('Content-Type: application/json');
        echo json_encode(['error' => $message]);
    }

    public static function getSecretKey() {
        return self::$secretKey;
    }
}