<?php
namespace Model;

class JsonDB {
    private $basePath = __DIR__ . '/../storage/';

    public function __construct() {
        // Pastikan direktori storage ada
        if (!is_dir($this->basePath)) {
            mkdir($this->basePath, 0777, true);
        }
    }

    /**
     * Membaca seluruh data dari file JSON.
     * @param string $filename Nama file (tanpa .json)
     * @return array
     */
    public function read(string $filename): array {
        $path = $this->basePath . $filename . '.json';
        if (!file_exists($path) || filesize($path) === 0) {
            return [];
        }
        $data = file_get_contents($path);
        return json_decode($data, true) ?? [];
    }

    /**
     * Menulis array data ke file JSON.
     * @param string $filename Nama file (tanpa .json)
     * @param array $data Data yang akan disimpan
     * @return bool
     */
    public function write(string $filename, array $data): bool {
        $path = $this->basePath . $filename . '.json';
        $json = json_encode($data, JSON_PRETTY_PRINT);
        return file_put_contents($path, $json) !== false;
    }
}