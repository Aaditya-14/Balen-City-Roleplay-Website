<?php
// api_upload_image.php - Upload image from device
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
$imageData = $data['image'] ?? '';

if (!$imageData) {
    http_response_code(400);
    echo json_encode(['error' => 'No image data provided']);
    exit;
}

// Validate base64 image data
if (!preg_match('/^data:image\/(png|jpg|jpeg|gif|webp);base64,/', $imageData)) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid image format']);
    exit;
}

try {
    // Extract image data
    $parts = explode(';', $imageData);
    if (count($parts) < 2) {
        throw new Exception('Invalid image data format');
    }
    
    $type = $parts[0];
    $dataParts = explode(',', $parts[1]);
    if (count($dataParts) < 2) {
        throw new Exception('Invalid base64 data');
    }
    
    $base64Data = $dataParts[1];
    $decodedData = base64_decode($base64Data);
    
    if ($decodedData === false) {
        throw new Exception('Failed to decode image data');
    }
    
    // Get image extension
    if (preg_match('/^data:image\/(\w+)/', $type, $matches)) {
        $extension = $matches[1];
    } else {
        $extension = 'jpg';
    }
    
    // Create uploads directory if it doesn't exist
    $uploadDir = 'uploads/items/';
    if (!file_exists($uploadDir)) {
        if (!@mkdir($uploadDir, 0755, true)) {
            throw new Exception('Failed to create upload directory. Please create "uploads/items/" folder manually and set write permissions.');
        }
    }
    
    // Check if directory is writable
    if (!is_writable($uploadDir)) {
        throw new Exception('Upload directory is not writable. Please set write permissions on "uploads/items/" folder.');
    }
    
    // Generate unique filename
    $filename = uniqid('item_', true) . '.' . $extension;
    $filepath = $uploadDir . $filename;
    
    // Save image
    if (@file_put_contents($filepath, $decodedData) === false) {
        throw new Exception('Failed to save image file. Check folder permissions.');
    }
    
    // Return URL
    $protocol = (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on') ? 'https' : 'http';
    $host = $_SERVER['HTTP_HOST'];
    $path = dirname($_SERVER['PHP_SELF']);
    $imageUrl = $protocol . '://' . $host . $path . '/' . $filepath;
    
    echo json_encode([
        'ok' => true,
        'url' => $imageUrl,
        'filename' => $filename
    ]);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'error' => 'Upload failed: ' . $e->getMessage()
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'error' => 'Unexpected error: ' . $e->getMessage()
    ]);
}
?>
