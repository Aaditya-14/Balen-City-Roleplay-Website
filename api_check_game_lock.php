<?php
// api_check_game_lock.php - Check if games are locked for current user
session_start();
require_once 'db.php';
require_once 'check_game_lock.php';

header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Not logged in']);
    exit;
}

$user_id = $_SESSION['user_id'];
$lock_status = isGameLocked($user_id);

echo json_encode($lock_status);
?>
