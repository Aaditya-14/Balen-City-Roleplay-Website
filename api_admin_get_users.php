<?php
// api_admin_get_users.php - Get all users for admin panel
require_once 'check_admin_auth.php';
require_once 'db.php';

header('Content-Type: application/json');

if (!isAdminLoggedIn()) {
    http_response_code(403);
    echo json_encode(['error' => 'Admin access required']);
    exit;
}

// Auto-expire old discounts
$conn->query("UPDATE discounts SET used=1 WHERE expires_at IS NOT NULL AND expires_at < NOW() AND used=0");

$stmt = $conn->prepare("
    SELECT 
        u.id, 
        u.username, 
        u.email, 
        u.created_at,
        COUNT(DISTINCT mp.id) as completed_games,
        SUM(CASE WHEN d.used = 0 AND (d.expires_at IS NULL OR d.expires_at > NOW()) THEN d.discount_percent ELSE 0 END) as active_discount,
        MAX(gl.locked_until) as locked_until
    FROM users u
    LEFT JOIN minigame_progress mp ON u.id = mp.user_id AND mp.completed = 1
    LEFT JOIN discounts d ON u.id = d.user_id
    LEFT JOIN game_locks gl ON u.id = gl.user_id AND gl.locked_until > NOW()
    WHERE u.is_admin = 0
    GROUP BY u.id
    ORDER BY u.created_at DESC
");

$stmt->execute();
$result = $stmt->get_result();

$users = [];
while ($row = $result->fetch_assoc()) {
    $users[] = $row;
}

$stmt->close();

echo json_encode(['users' => $users]);
