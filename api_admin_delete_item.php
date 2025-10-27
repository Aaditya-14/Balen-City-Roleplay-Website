<?php
// api_admin_delete_item.php - Delete item
session_start();
require_once 'db.php';
require_once 'check_admin_auth.php';

header('Content-Type: application/json');

// Check admin authentication
if (!isAdminLoggedIn()) {
    http_response_code(401);
    echo json_encode(['error' => 'Unauthorized']);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
$id = (int)($data['id'] ?? 0);

if (!$id) {
    http_response_code(400);
    echo json_encode(['error' => 'Item ID required']);
    exit;
}

// Delete item
$stmt = $conn->prepare("DELETE FROM items WHERE id=?");
$stmt->bind_param('i', $id);

if ($stmt->execute()) {
    if ($stmt->affected_rows > 0) {
        echo json_encode([
            'ok' => true,
            'message' => 'Item deleted successfully'
        ]);
    } else {
        echo json_encode([
            'ok' => false,
            'error' => 'Item not found'
        ]);
    }
} else {
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $stmt->error]);
}

$stmt->close();
?>
