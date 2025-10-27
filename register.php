<?php
// register.php
session_start();
require_once 'db.php';

$errors = [];
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = trim($_POST['username'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $password = $_POST['password'] ?? '';
    $confirm = $_POST['confirm'] ?? '';
    
    if (!$username || !$email || !$password) $errors[] = "All fields are required.";
    if ($password !== $confirm) $errors[] = "Passwords do not match.";
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) $errors[] = "Invalid email.";
    
    if (empty($errors)) {
        // check duplicates
        $stmt = $conn->prepare("SELECT id FROM users WHERE username=? OR email=? LIMIT 1");
        $stmt->bind_param('ss', $username, $email);
        $stmt->execute();
        $stmt->store_result();
        if ($stmt->num_rows > 0) {
            $errors[] = "Username or email already exists.";
        } else {
            $hash = password_hash($password, PASSWORD_DEFAULT);
            $ins = $conn->prepare("INSERT INTO users (username, email, password) VALUES (?, ?, ?)");
            $ins->bind_param('sss', $username, $email, $hash);
            if ($ins->execute()) {
                $_SESSION['user_id'] = $ins->insert_id;
                $_SESSION['username'] = $username;
                $_SESSION['is_admin'] = 0;
                session_regenerate_id(true);
                header("Location: shop.php");
                exit;
            } else {
                $errors[] = "Registration failed. Try again.";
            }
        }
        $stmt->close();
    }
}
?>
<!doctype html>
<html>
<head>
    <meta charset="utf-8">
    <title>Register - Balen City RP</title>
    <link rel="stylesheet" href="style.css">
    <style>
        .register-container {
            max-width: 400px;
            margin: 100px auto;
            padding: 30px;
            background: rgba(0, 0, 0, 0.8);
            border-radius: 15px;
            border: 2px solid var(--accent-color);
        }
        .register-container h2 {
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
        .btn-register {
            width: 100%;
            padding: 12px;
            background: linear-gradient(135deg, var(--accent-color), var(--accent-glow));
            border: none;
            border-radius: 25px;
            color: #000;
            font-weight: 700;
            cursor: pointer;
        }
        .login-link {
            text-align: center;
            margin-top: 15px;
            color: #fff;
        }
        .login-link a {
            color: var(--accent-color);
            text-decoration: none;
        }
    </style>
</head>
<body>
    <div class="register-container">
        <h2>🚗 Register Account</h2>
        <?php foreach($errors as $e) echo "<p class='error'>".htmlspecialchars($e)."</p>"; ?>
        <form method="post">
            <div class="form-group">
                <label>Username</label>
                <input name="username" required autofocus>
            </div>
            <div class="form-group">
                <label>Email</label>
                <input name="email" type="email" required>
            </div>
            <div class="form-group">
                <label>Password</label>
                <input name="password" type="password" required>
            </div>
            <div class="form-group">
                <label>Confirm Password</label>
                <input name="confirm" type="password" required>
            </div>
            <button type="submit" class="btn-register">Register</button>
        </form>
        <p class="login-link">Already have account? <a href="login.php">Login here</a></p>
        <p class="login-link"><a href="home.html">← Back to Home</a></p>
    </div>
</body>
</html>
