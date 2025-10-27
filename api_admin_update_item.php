<?php
// api_admin_update_item.php - Update existing item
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
$name = trim($data['name'] ?? '');
$category = trim($data['category'] ?? '');
$price = (int)($data['price'] ?? 0);
$image_url = trim($data['image_url'] ?? '');
$description = trim($data['description'] ?? '');

// Validate required fields
if (!$id || !$name || !$category || !$price || !$image_url) {
    http_response_code(400);
    echo json_encode(['error' => 'All fields are required']);
    exit;
}

// Update item
$stmt = $conn->prepare("UPDATE items SET name=?, category=?, price=?, image_url=?, description=? WHERE id=?");
$stmt->bind_param('ssissi', $name, $category, $price, $image_url, $description, $id);

if ($stmt->execute()) {
    if ($stmt->affected_rows > 0) {
        echo json_encode([
            'ok' => true,
            'message' => 'Item updated successfully'
        ]);
    } else {
        echo json_encode([
            'ok' => false,
            'error' => 'Item not found or no changes made'
        ]);
    }
} else {
    http_response_code(500);
    echo json_encode(['error' => 'Database error: ' . $stmt->error]);
}

$stmt->close();
?>
