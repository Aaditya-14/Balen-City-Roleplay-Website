<?php
// api_admin_add_item.php - Add new item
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

$name = trim($data['name'] ?? '');
$category = trim($data['category'] ?? '');
$category_type = trim($data['category_type'] ?? '');
$price = (int)($data['price'] ?? 0);
$image_url = trim($data['image_url'] ?? '');
$description = trim($data['description'] ?? '');

// Validate required fields
if (!$name || !$category || !$category_type || !$price || !$image_url) {
    http_response_code(400);
    echo json_encode(['error' => 'All fields are required']);
    exit;
}

// Validate category type
$validCategories = ['cars', 'housing', 'business'];
if (!in_array($category_type, $validCategories)) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid category type']);
    exit;
}

// Insert item
$stmt = $conn->prepare("INSERT INTO items (name, category, category_type, price, image_url, description) VALUES (?, ?, ?, ?, ?, ?)");

if ($stmt === false) {
    http_response_code(500);
    echo json_encode(['error' => 'Prepare failed: ' . $conn->error]);
    exit;
}

// Bind parameters: s=string, i=integer
$stmt->bind_param('sssiss', $name, $category, $category_type, $price, $image_url, $description);

if ($stmt->execute()) {
    echo json_encode([
        'ok' => true,
        'message' => 'Item added successfully',
        'item_id' => $stmt->insert_id
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'error' => 'Database error: ' . $stmt->error,
        'debug' => [
            'name' => $name,
            'category' => $category,
            'category_type' => $category_type,
            'price' => $price,
            'image_url' => substr($image_url, 0, 50) . '...',
            'description' => substr($description, 0, 50) . '...'
        ]
    ]);
}

$stmt->close();
?>
