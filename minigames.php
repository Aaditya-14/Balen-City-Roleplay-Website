<?php
// minigames.php - Protected minigames page (Optimized)
// Enable output buffering for better performance
ob_start();

require_once 'check_auth.php';
require_once 'check_game_lock.php';
requireLogin();

$username = getUsername();
$user_id = getUserId();

// Check if games are locked
$lock_status = isGameLocked($user_id);
$games_locked = $lock_status['locked'];
$locked_until = $lock_status['locked_until'] ?? null;

// Get user's completed games and discount in one go
require_once 'db.php';

// Optimized: Get completed games using index
$stmt = $conn->prepare("SELECT game_name FROM minigame_progress WHERE user_id=? AND completed=1");
$stmt->bind_param('i', $user_id);
$stmt->execute();
$result = $stmt->get_result();
$completed_games = [];
while ($row = $result->fetch_assoc()) {
    $completed_games[] = $row['game_name'];
}
$stmt->close();

// Optimized: Get current discount with indexed query
$stmt = $conn->prepare("SELECT discount_percent, code, used, expires_at FROM discounts WHERE user_id=? AND used=0 AND (expires_at IS NULL OR expires_at > NOW()) ORDER BY created_at DESC LIMIT 1");
$stmt->bind_param('i', $user_id);
$stmt->execute();
$result = $stmt->get_result();
$discount = $result->fetch_assoc();
$stmt->close();
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Mini Games - Balen City RP</title>
    <link rel="stylesheet" href="style.css">
    <style>
        .minigames-container {
            max-width: 1400px;
            margin: 0 auto;
            padding: 20px;
        }
        .minigames-header {
            text-align: center;
            margin-bottom: 40px;
        }
        .minigames-header h1 {
            font-size: 48px;
            color: var(--accent-color);
            margin-bottom: 10px;
        }
        .minigames-header p {
            color: #888;
            font-size: 18px;
        }
        .discount-status {
            background: rgba(0, 240, 255, 0.1);
            border: 2px solid var(--accent-color);
            border-radius: 15px;
            padding: 20px;
            margin-bottom: 40px;
            text-align: center;
        }
        .discount-status h3 {
            color: var(--accent-color);
            margin-bottom: 10px;
        }
        .discount-value {
            font-size: 48px;
            font-weight: 700;
            color: #00ff88;
        }
        .games-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 30px;
            margin-bottom: 40px;
        }
        .game-card {
            background: rgba(0, 0, 0, 0.6);
            border: 2px solid rgba(0, 240, 255, 0.3);
            border-radius: 15px;
            padding: 30px;
            text-align: center;
            transition: all 0.3s ease;
            position: relative;
        }
        .game-card:hover {
            transform: translateY(-5px);
            border-color: var(--accent-color);
            box-shadow: 0 10px 30px rgba(0, 240, 255, 0.3);
        }
        .game-card.completed {
            border-color: #00ff88;
            background: rgba(0, 255, 136, 0.05);
        }
        .game-icon {
            font-size: 64px;
            margin-bottom: 20px;
        }
        .game-title {
            font-size: 24px;
            color: var(--accent-color);
            margin-bottom: 10px;
        }
        .game-description {
            color: #888;
            margin-bottom: 20px;
            font-size: 14px;
        }
        .game-reward {
            background: rgba(255, 0, 100, 0.1);
            border: 1px solid #ff0064;
            border-radius: 20px;
            padding: 10px;
            margin-bottom: 20px;
            color: #ff6b6b;
            font-weight: 600;
        }
        .game-btn {
            padding: 12px 30px;
            background: linear-gradient(135deg, var(--accent-color), var(--accent-glow));
            border: none;
            border-radius: 25px;
            color: #000;
            font-weight: 700;
            cursor: pointer;
            transition: all 0.3s ease;
        }
        .game-btn:hover {
            transform: scale(1.05);
            box-shadow: 0 5px 20px rgba(0, 240, 255, 0.5);
        }
        .game-btn:disabled {
            background: #333;
            color: #666;
            cursor: not-allowed;
        }
        .completed-badge {
            position: absolute;
            top: 10px;
            right: 10px;
            background: #00ff88;
            color: #000;
            padding: 5px 15px;
            border-radius: 20px;
            font-weight: 700;
            font-size: 12px;
        }
        .header-nav {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 20px;
            background: rgba(0, 0, 0, 0.6);
            margin-bottom: 30px;
        }
        .nav-links {
            display: flex;
            gap: 15px;
        }
        .home-btn {
            padding: 10px 20px;
            background: rgba(0, 240, 255, 0.1);
            border: 2px solid var(--accent-color);
            border-radius: 25px;
            color: var(--accent-color);
            text-decoration: none;
            font-weight: 600;
            transition: all 0.3s ease;
        }
        .home-btn:hover {
            background: var(--accent-color);
            color: #000;
        }
        .user-info {
            display: flex;
            align-items: center;
            gap: 15px;
            color: var(--accent-color);
        }
    </style>
</head>
<body>
    <div class="header-nav">
        <div class="nav-links">
            <a href="home.html" class="home-btn">🏠 Home</a>
            <a href="shop.php" class="home-btn">🛒 Shop</a>
        </div>
        <div class="user-info">
            <span>👤 <?php echo htmlspecialchars($username); ?></span>
            <a href="logout.php" class="btn-logout">Logout</a>
        </div>
    </div>

    <div class="minigames-container">
        <div class="minigames-header">
            <h1>🎮 Mini Games</h1>
            <p>Complete games to earn discounts on cars!</p>
        </div>

        <?php if ($games_locked): ?>
        <div class="discount-status" style="border-color: #ff0064; background: rgba(255, 0, 100, 0.1);">
            <h3>🔒 Games Locked</h3>
            <p style="color: #ff6b6b; font-size: 18px;">You can only play ONE game every 24 hours!</p>
            <p style="color: #888;">Time remaining: <strong style="color: #00f0ff;"><?php echo getTimeRemaining($locked_until); ?></strong></p>
            <p style="color: #666; font-size: 14px;">Unlocks at: <?php echo date('M d, Y h:i A', strtotime($locked_until)); ?></p>
        </div>
        <?php elseif ($discount && !$discount['used']): ?>
        <div class="discount-status">
            <h3>🎉 Your Current Discount</h3>
            <div class="discount-value"><?php echo $discount['discount_percent']; ?>%</div>
            <p>Code: <strong><?php echo htmlspecialchars($discount['code']); ?></strong></p>
            <p style="color: #888; font-size: 14px;">This discount will be automatically applied in the shop!</p>
            <?php if (isset($discount['expires_at']) && $discount['expires_at']): ?>
            <p style="color: #ff6b6b; font-size: 14px; margin-top: 10px;">
                ⏰ Expires: <strong><?php echo date('M d, Y h:i A', strtotime($discount['expires_at'])); ?></strong>
            </p>
            <?php endif; ?>
        </div>
        <?php else: ?>
        <div class="discount-status" style="border-color: #00ff88; background: rgba(0, 255, 136, 0.1);">
            <h3>✅ Ready to Play!</h3>
            <p style="color: #00ff88; font-size: 18px;">Choose ONE game to play today!</p>
            <p style="color: #888; font-size: 14px;">⚠️ After playing, all games will be locked for 24 hours</p>
        </div>
        <?php endif; ?>

        <div class="games-grid">
            <!-- Guess the Word -->
            <div class="game-card <?php echo in_array('guess the word', $completed_games) ? 'completed' : ''; ?>">
                <?php if (in_array('guess the word', $completed_games)): ?>
                <div class="completed-badge">✅ Completed</div>
                <?php endif; ?>
                <div class="game-icon">🔤</div>
                <div class="game-title">Guess the Word</div>
                <div class="game-description">Decode the encrypted word using crypto clues</div>
                <div class="game-reward">🎁 Reward: 4% Discount</div>
                <?php if ($games_locked): ?>
                    <button class="game-btn" disabled style="background: #333; color: #666; cursor: not-allowed;">🔒 Locked</button>
                <?php elseif (in_array('guess the word', $completed_games)): ?>
                    <button class="game-btn" disabled style="background: #00ff88; color: #000; cursor: not-allowed;">✅ Completed</button>
                <?php else: ?>
                    <a href="games/guess the word/index.html" class="game-btn" style="text-decoration: none;">Play Now</a>
                <?php endif; ?>
            </div>

            <!-- Maths IQ -->
            <div class="game-card <?php echo in_array('maths iq', $completed_games) ? 'completed' : ''; ?>">
                <?php if (in_array('maths iq', $completed_games)): ?>
                <div class="completed-badge">✅ Completed</div>
                <?php endif; ?>
                <div class="game-icon">🧮</div>
                <div class="game-title">Maths IQ</div>
                <div class="game-description">Solve mathematical puzzles and test your IQ</div>
                <div class="game-reward">🎁 Reward: 2% Discount</div>
                <?php if ($games_locked): ?>
                    <button class="game-btn" disabled style="background: #333; color: #666; cursor: not-allowed;">🔒 Locked</button>
                <?php elseif (in_array('maths iq', $completed_games)): ?>
                    <button class="game-btn" disabled style="background: #00ff88; color: #000; cursor: not-allowed;">✅ Completed</button>
                <?php else: ?>
                    <a href="games/maths iq/index.html" class="game-btn" style="text-decoration: none;">Play Now</a>
                <?php endif; ?>
            </div>

            <!-- Print Fingerprint -->
            <div class="game-card <?php echo in_array('print Fingerprint', $completed_games) ? 'completed' : ''; ?>">
                <?php if (in_array('print Fingerprint', $completed_games)): ?>
                <div class="completed-badge">✅ Completed</div>
                <?php endif; ?>
                <div class="game-icon">👆</div>
                <div class="game-title">Fingerprint Match</div>
                <div class="game-description">Match the fingerprint patterns correctly</div>
                <div class="game-reward">🎁 Reward: 6% Discount</div>
                <?php if ($games_locked): ?>
                    <button class="game-btn" disabled style="background: #333; color: #666; cursor: not-allowed;">🔒 Locked</button>
                <?php elseif (in_array('print Fingerprint', $completed_games)): ?>
                    <button class="game-btn" disabled style="background: #00ff88; color: #000; cursor: not-allowed;">✅ Completed</button>
                <?php else: ?>
                    <a href="games/print Fingerprint/index.html" class="game-btn" style="text-decoration: none;">Play Now</a>
                <?php endif; ?>
            </div>

            <!-- Seen Unseen -->
            <div class="game-card <?php echo in_array('seen unseen', $completed_games) ? 'completed' : ''; ?>">
                <?php if (in_array('seen unseen', $completed_games)): ?>
                <div class="completed-badge">✅ Completed</div>
                <?php endif; ?>
                <div class="game-icon">👁️</div>
                <div class="game-title">Seen Unseen</div>
                <div class="game-description">Test your memory and observation skills</div>
                <div class="game-reward">🎁 Reward: 4% Discount</div>
                <?php if ($games_locked): ?>
                    <button class="game-btn" disabled style="background: #333; color: #666; cursor: not-allowed;">🔒 Locked</button>
                <?php elseif (in_array('seen unseen', $completed_games)): ?>
                    <button class="game-btn" disabled style="background: #00ff88; color: #000; cursor: not-allowed;">✅ Completed</button>
                <?php else: ?>
                    <a href="games/seen unseen/index .html" class="game-btn" style="text-decoration: none;">Play Now</a>
                <?php endif; ?>
            </div>

            <!-- Wordfalls -->
            <div class="game-card <?php echo in_array('wordfalls', $completed_games) ? 'completed' : ''; ?>">
                <?php if (in_array('wordfalls', $completed_games)): ?>
                <div class="completed-badge">✅ Completed</div>
                <?php endif; ?>
                <div class="game-icon">📝</div>
                <div class="game-title">Wordfalls</div>
                <div class="game-description">Catch falling words and form sentences</div>
                <div class="game-reward">🎁 Reward: 7% Discount</div>
                <?php if ($games_locked): ?>
                    <button class="game-btn" disabled style="background: #333; color: #666; cursor: not-allowed;">🔒 Locked</button>
                <?php elseif (in_array('wordfalls', $completed_games)): ?>
                    <button class="game-btn" disabled style="background: #00ff88; color: #000; cursor: not-allowed;">✅ Completed</button>
                <?php else: ?>
                    <a href="games/wordfalls/index.html" class="game-btn" style="text-decoration: none;">Play Now</a>
                <?php endif; ?>
            </div>
        </div>

        <div style="text-align: center; margin-top: 40px;">
            <p style="color: #888;">Complete games to get up to <strong style="color: #00ff88;">7% discount</strong> on all cars!</p>
            <a href="shop.php" class="game-btn" style="display: inline-block; text-decoration: none; margin-top: 20px;">
                🛒 Go to Shop
            </a>
        </div>
    </div>
    
    <script src="minigames-effects.js"></script>
</body>
</html>
