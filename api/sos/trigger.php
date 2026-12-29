<?php
// C:\xampp\htdocs\HEALTHCARE\api\sos\trigger.php
require_once __DIR__ . '/config.php';

try {
    $db = getDatabase();
    ensureSosTablesExist($db);

    $input = getJsonInput();

    $sessionId   = 'sos_' . bin2hex(random_bytes(8));
    $device      = $input['device'] ?? 'web';
    $gestureType = $input['gestureType'] ?? 'manual_button';
    $senderPhone = $input['senderPhone'] ?? '';
    $citizenId   = $input['citizenId'] ?? null;

    $lat = null;
    $lon = null;
    if (isset($input['location']) && is_array($input['location'])) {
        $lat = isset($input['location']['lat']) ? (float)$input['location']['lat'] : null;
        $lon = isset($input['location']['lon']) ? (float)$input['location']['lon'] : null;
    }

    $sql = "
        INSERT INTO sos_sessions
            (session_id, citizen_id, sender_phone, gesture_type, device, latitude, longitude, status)
        VALUES
            (:session_id, :citizen_id, :sender_phone, :gesture_type, :device, :latitude, :longitude, 'triggered')
    ";

    $stmt = $db->prepare($sql);
    $stmt->execute([
        'session_id'   => $sessionId,
        'citizen_id'   => $citizenId,
        'sender_phone' => $senderPhone,
        'gesture_type' => $gestureType,
        'device'       => $device,
        'latitude'     => $lat,
        'longitude'    => $lon
    ]);

    if ($lat !== null && $lon !== null) {
        $locSql = "
            INSERT INTO sos_location_logs
                (session_id, latitude, longitude, update_number)
            VALUES
                (:session_id, :latitude, :longitude, 1)
        ";
        $locStmt = $db->prepare($locSql);
        $locStmt->execute([
            'session_id' => $sessionId,
            'latitude'   => $lat,
            'longitude'  => $lon
        ]);
    }

    respondJson([
        'sessionId'        => $sessionId,
        'countdownSeconds' => 10,
        'message'          => 'Emergency SOS session initialized'
    ]);

} catch (Throwable $e) {
    error_log("SOS Trigger Error: " . $e->getMessage());
    respondJson(['error' => 'Failed to initialize emergency SOS session.'], 500);
}
?>