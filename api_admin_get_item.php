<?php
// api_admin_get_item.php - Get single item by ID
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

$itemId = $_GET['id'] ?? 0;

if (!$itemId) {
    http_response_code(400);
    echo json_encode(['error' => 'Item ID required']);
    exit;
}

$stmt = $conn->prepare("SELECT id, name, category, category_type, price, image_url, description FROM items WHERE id=?");
$stmt->bind_param('i', $itemId);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    http_response_code(404);
    echo json_encode(['error' => 'Item not found']);
    exit;
}

$item = $result->fetch_assoc();
echo json_encode([
    'item' => [
        'id' => (int)$item['id'],
        'name' => $item['name'],
        'category' => $item['category'],
        'category_type' => $item['category_type'],
        'price' => (int)$item['price'],
        'image_url' => $item['image_url'],
        'description' => $item['description']
    ]
]);
?>
