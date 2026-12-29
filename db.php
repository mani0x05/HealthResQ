<?php
/**
 * HealthResQ - Supabase PostgreSQL Database Connection
 * Uses PHP PDO with PostgreSQL driver (pdo_pgsql)
 */

if (!isset($pdo)) {
    // Allow environment variables with fallback to verified working connection settings
    $host = getenv('DB_HOST') ?: 'aws-0-eu-west-1.pooler.supabase.com';
    $port = getenv('DB_PORT') ?: '5432';
    $dbname = getenv('DB_NAME') ?: 'postgres';
    $user = getenv('DB_USER') ?: 'postgres.yzbgukxdkgtgvwkdrqny';
    $password = getenv('DB_PASSWORD') ?: 'Mani@646542';

    $dsn = "pgsql:host={$host};port={$port};dbname={$dbname};sslmode=require";

    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ];

    try {
        $pdo = new PDO($dsn, $user, $password, $options);
        // Expose $conn and $db aliases for seamless backwards-compatibility
        $conn = $pdo;
        $db   = $pdo;
    } catch (PDOException $e) {
        error_log("HealthResQ Database Connection Failed: " . $e->getMessage());
        if (!headers_sent()) {
            http_response_code(500);
            if (isset($_SERVER['HTTP_ACCEPT']) && strpos($_SERVER['HTTP_ACCEPT'], 'application/json') !== false) {
                header('Content-Type: application/json; charset=utf-8');
                echo json_encode([
                    'success' => false,
                    'message' => 'Database service currently unavailable. Please try again later.'
                ]);
                exit;
            }
        }
        exit("Database service currently unavailable. Please contact the administrator.");
    }
} else {
    // Already initialized
    if (!isset($conn)) $conn = $pdo;
    if (!isset($db))   $db = $pdo;
}
