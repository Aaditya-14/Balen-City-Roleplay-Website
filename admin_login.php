<?php
// admin_login.php - Dedicated admin login page
session_start();
require_once 'db.php';

$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = trim($_POST['username'] ?? '');
    $password = $_POST['password'] ?? '';
    
    if ($username && $password) {
        // Check admin_users table (separate admin table)
        $stmt = $conn->prepare("SELECT id, admin_password, admin_email, full_name FROM admin_users WHERE admin_username=? LIMIT 1");
        
        if ($stmt === false) {
            die("<h2>Database Error</h2><p>The 'admin_users' table or its columns are incorrect!</p><p><strong>Fix:</strong> Ensure the table exists and has columns: `admin_username`, `admin_password`, `admin_email`, `full_name`.</p><p>Error: " . $conn->error . "</p>");
        }
        
        $stmt->bind_param('s', $username);
        $stmt->execute();
        $result = $stmt->get_result();
        
        if ($result->num_rows === 1) {
            $user = $result->fetch_assoc();
            $id = $user['id'];
            $hash = $user['admin_password'];
            $email = $user['admin_email'];
            $full_name = $user['full_name'];
            
            if (password_verify($password, $hash)) {
                // Admin login successful
                $_SESSION['admin_id'] = $id;
                $_SESSION['admin_username'] = $username; // Keep session key for consistency
                $_SESSION['admin_email'] = $email;      // Keep session key
                $_SESSION['admin_name'] = $full_name;    // Keep session key
                $_SESSION['is_admin'] = 1;
                
                // Update last login
                $update = $conn->prepare("UPDATE admin_users SET last_login=NOW() WHERE id=?");
                $update->bind_param('i', $id);
                $update->execute();
                
                session_regenerate_id(true);
                header("Location: admin_dashboard.php");
                exit;
            } else {
                $error = "Invalid admin credentials.";
            }
        } else {
            $error = "Invalid admin credentials.";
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
    <title>Admin Login - Balen City RP</title>
    <link rel="stylesheet" href="style.css">
    <style>
        body {
            background: linear-gradient(135deg, #1a1a2e, #16213e, #0f3460);
        }
        .admin-login-container {
            max-width: 450px;
            margin: 100px auto;
            padding: 40px;
            background: rgba(0, 0, 0, 0.9);
            border-radius: 20px;
            border: 3px solid #ff0064;
            box-shadow: 0 0 50px rgba(255, 0, 100, 0.5);
        }
        .admin-login-container h2 {
            text-align: center;
            color: #ff0064;
            margin-bottom: 10px;
            font-size: 32px;
        }
        .admin-badge {
            text-align: center;
            font-size: 48px;
            margin-bottom: 20px;
        }
        .subtitle {
            text-align: center;
            color: #888;
            margin-bottom: 30px;
            font-size: 14px;
        }
        .form-group {
            margin-bottom: 25px;
        }
        .form-group label {
            display: block;
            margin-bottom: 8px;
            color: #fff;
            font-weight: 600;
        }
        .form-group input {
            width: 100%;
            padding: 12px;
            border: 2px solid #ff0064;
            background: rgba(0, 0, 0, 0.5);
            color: #fff;
            border-radius: 8px;
            font-size: 16px;
        }
        .form-group input:focus {
            outline: none;
            border-color: #00f0ff;
            box-shadow: 0 0 15px rgba(0, 240, 255, 0.3);
        }
        .error {
            color: #ff0064;
            text-align: center;
            margin-bottom: 20px;
            padding: 10px;
            background: rgba(255, 0, 100, 0.1);
            border-radius: 5px;
            border: 1px solid #ff0064;
        }
        .btn-admin-login {
            width: 100%;
            padding: 15px;
            background: linear-gradient(135deg, #ff0064, #ff6b6b);
            border: none;
            border-radius: 30px;
            color: #fff;
            font-weight: 700;
            font-size: 18px;
            cursor: pointer;
            transition: all 0.3s ease;
        }
        .btn-admin-login:hover {
            transform: translateY(-2px);
            box-shadow: 0 10px 30px rgba(255, 0, 100, 0.5);
        }
        .links {
            text-align: center;
            margin-top: 25px;
            color: #888;
        }
        .links a {
            color: #00f0ff;
            text-decoration: none;
            margin: 0 10px;
        }
        .links a:hover {
            text-decoration: underline;
        }
        .security-notice {
            text-align: center;
            margin-top: 20px;
            padding: 15px;
            background: rgba(255, 0, 100, 0.1);
            border-radius: 10px;
            border: 1px solid #ff0064;
            color: #ff6b6b;
            font-size: 12px;
        }
    </style>
</head>
<body>
    <div class="admin-login-container">
        <div class="admin-badge">👑</div>
        <h2>Admin Access</h2>
        <p class="subtitle">Authorized Personnel Only</p>
        
        <?php if($error): ?>
            <div class="error">🚫 <?php echo htmlspecialchars($error); ?></div>
        <?php endif; ?>
        
        <form method="post">
            <div class="form-group">
                <label>👤 Admin Username</label>
                <input name="username" required autofocus placeholder="Enter admin username">
            </div>
            <div class="form-group">
                <label>🔒 Admin Password</label>
                <input name="password" type="password" required placeholder="Enter admin password">
            </div>
            <button type="submit" class="btn-admin-login">🔐 Admin Login</button>
        </form>
        
        <div class="security-notice">
            ⚠️ This area is restricted to administrators only. All login attempts are logged.
        </div>
        
        <div class="links">
            <a href="login.php">← User Login</a> | 
            <a href="home.html">← Back to Home</a>
        </div>
    </div>
</body>
</html>
