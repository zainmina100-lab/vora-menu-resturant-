<?php
// Shared helpers: database connection and JSON responses.
// Default values match a normal XAMPP install. Change them if yours differ.
const DB_HOST = 'localhost';
const DB_NAME = 'vora';
const DB_USER = 'root';
const DB_PASS = '';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

// Send a JSON response and stop.
function respond(array $data, int $status = 200): void
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

// Open the database connection (PDO with prepared statements).
function db(): PDO
{
    try {
        return new PDO(
            'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4',
            DB_USER,
            DB_PASS,
            [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ]
        );
    } catch (PDOException $e) {
        respond(['ok' => false, 'error' => 'database'], 500);
    }
}

// Password for admin.php (change it before showing the project to anyone).
const ADMIN_PASS = 'vora2026';
