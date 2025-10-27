<?php
// check_game_lock.php - Check if user can play games
require_once 'db.php';

function isGameLocked($user_id) {
    global $conn;
    
    // Check if user has an active lock
    $stmt = $conn->prepare("SELECT locked_until FROM game_locks WHERE user_id=? AND locked_until > NOW() ORDER BY locked_until DESC LIMIT 1");
    $stmt->bind_param('i', $user_id);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows > 0) {
        $row = $result->fetch_assoc();
        return [
            'locked' => true,
            'locked_until' => $row['locked_until']
        ];
    }
    
    return ['locked' => false];
}

function lockGames($user_id) {
    global $conn;
    
    // Lock games for 24 hours
    $locked_until = date('Y-m-d H:i:s', strtotime('+24 hours'));
    
    $stmt = $conn->prepare("INSERT INTO game_locks (user_id, locked_until) VALUES (?, ?)");
    $stmt->bind_param('is', $user_id, $locked_until);
    
    if ($stmt->execute()) {
        error_log("LOCK SUCCESS: User $user_id locked until $locked_until");
    } else {
        error_log("LOCK ERROR: " . $stmt->error);
    }
    
    $stmt->close();
    
    return $locked_until;
}

function getTimeRemaining($locked_until) {
    $now = time();
    $unlock_time = strtotime($locked_until);
    $diff = $unlock_time - $now;
    
    if ($diff <= 0) return "Unlocked";
    
    $hours = floor($diff / 3600);
    $minutes = floor(($diff % 3600) / 60);
    
    return sprintf("%d hours %d minutes", $hours, $minutes);
}
?>
