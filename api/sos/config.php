<?php
// C:\xampp\htdocs\HEALTHCARE\api\sos\config.php
if (!headers_sent()) {
    header('Content-Type: application/json; charset=utf-8');
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization');
}

if (isset($_SERVER['REQUEST_METHOD']) && $_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . '/../../db.php';

function getDatabase() {
    global $pdo, $conn, $db;
    if (isset($pdo) && $pdo instanceof PDO) {
        return $pdo;
    }
    if (isset($conn) && $conn instanceof PDO) {
        return $conn;
    }
    if (isset($db) && $db instanceof PDO) {
        return $db;
    }
    throw new Exception('No valid PDO connection found in db.php');
}

function respondJson($data, $statusCode = 200) {
    http_response_code($statusCode);
    echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
    exit;
}

function getJsonInput() {
    $raw = file_get_contents('php://input');
    $data = json_decode($raw, true);
    if (!is_array($data)) {
        $data = $_POST;
    }
    return $data;
}

function ensureSosTablesExist($db) {
    // In Supabase PostgreSQL, tables sos_sessions and sos_location_logs
    // are already created with identity sequences and verified in the public schema.
    return true;
}
?>