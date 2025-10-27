<?php
// api_admin_get_items.php - Get items by category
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

$category = $_GET['category'] ?? 'cars';

// Validate category
$validCategories = ['cars', 'housing', 'business'];
if (!in_array($category, $validCategories)) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid category']);
    exit;
}

// Get items
$stmt = $conn->prepare("SELECT id, name, category, category_type, price, image_url, description, created_at FROM items WHERE category_type=? ORDER BY created_at DESC");
$stmt->bind_param('s', $category);
$stmt->execute();
$result = $stmt->get_result();

$items = [];
while ($row = $result->fetch_assoc()) {
    $items[] = [
        'id' => (int)$row['id'],
        'name' => $row['name'],
        'category' => $row['category'],
        'category_type' => $row['category_type'],
        'price' => (int)$row['price'],
        'image_url' => $row['image_url'],
        'description' => $row['description'],
        'created_at' => $row['created_at']
    ];
}

echo json_encode(['items' => $items]);
?>
