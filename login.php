<?php
// login.php
session_start();
require_once 'db.php';

$error = '';
$redirect = $_GET['redirect'] ?? 'shop.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = trim($_POST['username'] ?? '');
    $password = $_POST['password'] ?? '';
    
    if ($username && $password) {
        $stmt = $conn->prepare("SELECT id, password, is_admin FROM users WHERE username=? LIMIT 1");
        
        if ($stmt === false) {
            die("<h2>Database Error</h2><p>The 'users' table doesn't exist yet!</p><p><strong>Fix:</strong> Visit <a href='fix_database.php'>fix_database.php</a> to set up the database.</p><p>Error: " . $conn->error . "</p>");
        }
        
        $stmt->bind_param('s', $username);
        $stmt->execute();
        $stmt->store_result();
        if ($stmt->num_rows === 1) {
            $stmt->bind_result($id, $hash, $is_admin);
            $stmt->fetch();
            if (password_verify($password, $hash)) {
                $_SESSION['user_id'] = $id;
                $_SESSION['username'] = $username;
                $_SESSION['is_admin'] = $is_admin;
                session_regenerate_id(true);
                header("Location: " . $redirect);
                exit;
            } else {
                $error = "Invalid credentials.";
            }
        } else {
            $error = "Invalid credentials.";
        }
        $stmt->close();
    } else {
        $error = "Enter username and password.";
    }
}
?>
<!doctype html>
<html>
<head>
    <meta charset="utf-8">
    <title>Login - Balen City RP</title>
    <link rel="stylesheet" href="style.css">
    <style>
        .login-container {
            max-width: 400px;
            margin: 100px auto;
            padding: 30px;
            background: rgba(0, 0, 0, 0.8);
            border-radius: 15px;
            border: 2px solid var(--accent-color);
        }
        .login-container h2 {
            text-align: center;
            color: var(--accent-color);
            margin-bottom: 20px;
        }
        .form-group {
            margin-bottom: 20px;
        }
        .form-group label {
            display: block;
            margin-bottom: 5px;
            color: #fff;
        }
        .form-group input {
            width: 100%;
            padding: 10px;
            border: 1px solid var(--accent-color);
            background: rgba(0, 0, 0, 0.5);
            color: #fff;
            border-radius: 5px;
        }
        .error {
            color: #ff0064;
            text-align: center;
            margin-bottom: 15px;
        }
        .btn-login {
            width: 100%;
            padding: 12px;
            background: linear-gradient(135deg, var(--accent-color), var(--accent-glow));
            border: none;
            border-radius: 25px;
            color: #000;
            font-weight: 700;
            cursor: pointer;
        }
        .register-link {
            text-align: center;
            margin-top: 15px;
            color: #fff;
        }
        .register-link a {
            color: var(--accent-color);
            text-decoration: none;
        }
    </style>
</head>
<body>
    <div class="login-container">
        <h2>🚗 Login to Shop</h2>
        <?php if($error) echo "<p class='error'>".htmlspecialchars($error)."</p>"; ?>
        <form method="post">
            <input type="hidden" name="redirect" value="<?php echo htmlspecialchars($redirect); ?>">
            <div class="form-group">
                <label>Username</label>
                <input name="username" required autofocus>
            </div>
            <div class="form-group">
                <label>Password</label>
                <input name="password" type="password" required>
            </div>
            <button type="submit" class="btn-login">Login</button>
        </form>
        <p class="register-link">No account? <a href="register.php">Register here</a></p>
        <p class="register-link"><a href="home.html">← Back to Home</a></p>
    </div>
</body>
</html>
