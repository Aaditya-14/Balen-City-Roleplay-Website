<?php
// api_complete_minigame.php - Mark minigame as completed and award discount
// Version 3.0 - Bulletproof Edition

// Start output buffering to catch any accidental output
ob_start();

session_start();
require_once 'db.php';

// Set headers before any output
header('Content-Type: application/json');
header('Cache-Control: no-cache, must-revalidate');
header('X-Content-Type-Options: nosniff');

// Clear any output that might have leaked
ob_clean();

// Error handler to catch any PHP errors and return JSON
set_error_handler(function($errno, $errstr, $errfile, $errline) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'error' => 'Server error occurred',
        'message' => 'An internal server error occurred. Please try again.',
        'debug' => [
            'message' => $errstr,
            'file' => basename($errfile),
            'line' => $errline
        ]
    ]);
    exit;
});

// Exception handler
set_exception_handler(function($exception) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'error' => 'Server exception occurred',
        'message' => 'An unexpected error occurred. Please try again.',
        'debug' => [
            'message' => $exception->getMessage(),
            'file' => basename($exception->getFile()),
            'line' => $exception->getLine()
        ]
    ]);
    exit;
});

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed', 'method' => $_SERVER['REQUEST_METHOD']]);
    exit;
}

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['ok' => false, 'error' => 'Not logged in. Please log in and try again.', 'session' => isset($_SESSION) ? 'exists' : 'missing']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
$game_name = $data['game_name'] ?? '';
$won = $data['won'] ?? false; // Whether user won or lost
$user_id = $_SESSION['user_id'];

// Log for debugging
error_log("API: User $user_id playing game: $game_name, Won: " . ($won ? 'YES' : 'NO'));

// ALWAYS lock games for 24 hours (whether win or lose)
require_once 'check_game_lock.php';
$locked_until = lockGames($user_id);

error_log("API: Games locked until: $locked_until");

if (!$game_name) {
    http_response_code(400);
    echo json_encode([
        'ok' => false,
        'error' => 'Game name required',
        'locked_until' => $locked_until
    ]);
    exit;
}

// If user lost, just return locked status
if (!$won) {
    error_log("API: User lost - returning lock status");
    echo json_encode([
        'ok' => true,
        'won' => false,
        'message' => 'Game locked for 24 hours. Try again tomorrow!',
        'locked_until' => $locked_until
    ]);
    exit;
}

// User won - proceed with discount
// Game discount mapping
$game_discounts = [
    'guess the word' => 4,
    'maths iq' => 2,
    'print Fingerprint' => 6,
    'seen unseen' => 4,
    'wordfalls' => 7
];

$discount_percent = $game_discounts[strtolower($game_name)] ?? 0;

if ($discount_percent === 0) {
    http_response_code(400);
    echo json_encode([
        'ok' => false,
        'error' => 'Invalid game name',
        'locked_until' => $locked_until
    ]);
    exit;
}

// Check if already completed
$stmt = $conn->prepare("SELECT id FROM minigame_progress WHERE user_id=? AND game_name=? LIMIT 1");
$stmt->bind_param('is', $user_id, $game_name);
$stmt->execute();
$stmt->store_result();

if ($stmt->num_rows > 0) {
    echo json_encode([
        'ok' => false,
        'message' => 'Game already completed',
        'locked_until' => $locked_until
    ]);
    exit;
}
$stmt->close();

// Mark game as completed
$stmt = $conn->prepare("INSERT INTO minigame_progress (user_id, game_name, completed, completed_at) VALUES (?, ?, 1, NOW())");
$stmt->bind_param('is', $user_id, $game_name);
$stmt->execute();
$stmt->close();

// Check if user already has an unused discount
$stmt = $conn->prepare("SELECT id FROM discounts WHERE user_id=? AND used=0 LIMIT 1");
$stmt->bind_param('i', $user_id);
$stmt->execute();
$stmt->store_result();

if ($stmt->num_rows > 0) {
    // Update existing discount and extend expiry
    $stmt->close();
    $expires_at = date('Y-m-d H:i:s', strtotime('+24 hours'));
    $stmt = $conn->prepare("UPDATE discounts SET discount_percent = discount_percent + ?, expires_at = ? WHERE user_id=? AND used=0");
    $stmt->bind_param('isi', $discount_percent, $expires_at, $user_id);
    $stmt->execute();
    $stmt->close();
    
    // Get updated discount
    $stmt = $conn->prepare("SELECT discount_percent, code, expires_at FROM discounts WHERE user_id=? AND used=0 LIMIT 1");
    $stmt->bind_param('i', $user_id);
    $stmt->execute();
    $result = $stmt->get_result();
    $discount = $result->fetch_assoc();
    $stmt->close();
    
    echo json_encode([
        'ok' => true,
        'message' => 'Discount updated!',
        'discount_percent' => $discount['discount_percent'],
        'code' => $discount['code'],
        'locked_until' => $locked_until
    ]);
} else {
    // Create new discount with 24-hour expiry
    $stmt->close();
    $code = 'EDM-' . strtoupper(substr(md5(uniqid('', true)), 0, 8));
    $expires_at = date('Y-m-d H:i:s', strtotime('+24 hours'));
    
    $stmt = $conn->prepare("INSERT INTO discounts (user_id, discount_percent, code, expires_at) VALUES (?, ?, ?, ?)");
    $stmt->bind_param('iiss', $user_id, $discount_percent, $code, $expires_at);
    
    if ($stmt->execute()) {
        echo json_encode([
            'ok' => true,
            'won' => true,
            'message' => 'Discount awarded!',
            'discount_percent' => $discount_percent,
            'code' => $code,
            'locked_until' => $locked_until
        ]);
    } else {
        http_response_code(500);
        echo json_encode([
            'ok' => false,
            'error' => 'Database error',
            'locked_until' => $locked_until
        ]);
    }
    $stmt->close();
}
