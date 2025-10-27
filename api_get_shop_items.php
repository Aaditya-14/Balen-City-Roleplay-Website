<?php
// api_get_shop_items.php - Get items for shop (Optimized with caching)
// Enable output buffering and compression
ob_start('ob_gzhandler');

require_once 'db.php';

// Cache headers for better performance
header('Content-Type: application/json');
header('Cache-Control: public, max-age=300'); // Cache for 5 minutes

$category_type = $_GET['type'] ?? 'cars';

// Validate category type
$validTypes = ['cars', 'housing', 'business'];
if (!in_array($category_type, $validTypes)) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid category type']);
    exit;
}

// Get items from database
$stmt = $conn->prepare("SELECT id, name, category, category_type, price, image_url as image, description FROM items WHERE category_type=? ORDER BY created_at DESC");
$stmt->bind_param('s', $category_type);
$stmt->execute();
$result = $stmt->get_result();

$items = [];
while ($row = $result->fetch_assoc()) {
    $items[] = [
        'id' => (int)$row['id'],
        'name' => $row['name'],
        'category' => $row['category'],
        'price' => (int)$row['price'],
        'image' => $row['image'],
        'description' => $row['description']
    ];
}

echo json_encode(['items' => $items]);
$stmt->close();
?>
