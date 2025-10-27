<?php
// api_get_user_discounts.php - Get user's current discount status
session_start();
require_once 'db.php';

header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Not logged in']);
    exit;
}

$user_id = $_SESSION['user_id'];

// Auto-expire old discounts
$conn->query("UPDATE discounts SET used=1 WHERE expires_at IS NOT NULL AND expires_at < NOW() AND used=0");

// Get completed minigames
$stmt = $conn->prepare("SELECT game_name, completed FROM minigame_progress WHERE user_id=? AND completed=1");
$stmt->bind_param('i', $user_id);
$stmt->execute();
$result = $stmt->get_result();

$completed_games = [];
while ($row = $result->fetch_assoc()) {
    $completed_games[] = $row['game_name'];
}
$stmt->close();

// Get unused discount (not expired)
$stmt = $conn->prepare("SELECT discount_percent, code, used, expires_at FROM discounts WHERE user_id=? AND used=0 AND (expires_at IS NULL OR expires_at > NOW()) ORDER BY created_at DESC LIMIT 1");
$stmt->bind_param('i', $user_id);
$stmt->execute();
$result = $stmt->get_result();
$discount = $result->fetch_assoc();
$stmt->close();

echo json_encode([
    'completed_games' => $completed_games,
    'discount' => $discount,
    'has_active_discount' => $discount && !$discount['used']
]);
