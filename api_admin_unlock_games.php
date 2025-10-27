<?php
// api_admin_unlock_games.php - Admin endpoint to unlock games for a user
require_once 'check_admin_auth.php';
require_once 'db.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

if (!isAdminLoggedIn()) {
    http_response_code(403);
    echo json_encode(['error' => 'Admin access required']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
$target_user_id = $data['user_id'] ?? 0;

if (!$target_user_id) {
    http_response_code(400);
    echo json_encode(['error' => 'User ID required']);
    exit;
}

try {
    // Delete all game locks for this user
    $stmt = $conn->prepare("DELETE FROM game_locks WHERE user_id=?");
    $stmt->bind_param('i', $target_user_id);
    $stmt->execute();
    $affected = $stmt->affected_rows;
    $stmt->close();
    
    echo json_encode([
        'ok' => true, 
        'message' => 'Games unlocked successfully',
        'affected_rows' => $affected
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}
?>
