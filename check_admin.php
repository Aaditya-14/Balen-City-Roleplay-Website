<?php
// check_admin.php - Check admin user in database
require_once 'db.php';

echo "<h2>Admin User Check</h2>";

// Check if table exists
$result = $conn->query("SHOW TABLES LIKE 'admin_users'");
if ($result->num_rows == 0) {
    echo "<p style='color:red;'>❌ Table 'admin_users' does NOT exist!</p>";
    echo "<p><strong>Fix:</strong> Run FIX_ADMIN_USER.sql in phpMyAdmin</p>";
    exit;
}

echo "<p style='color:green;'>✅ Table 'admin_users' exists</p>";

// Check table structure
echo "<h3>Table Structure:</h3>";
$result = $conn->query("DESCRIBE admin_users");
echo "<table border='1' cellpadding='5'>";
echo "<tr><th>Field</th><th>Type</th><th>Null</th><th>Key</th></tr>";
while ($row = $result->fetch_assoc()) {
    echo "<tr>";
    echo "<td>{$row['Field']}</td>";
    echo "<td>{$row['Type']}</td>";
    echo "<td>{$row['Null']}</td>";
    echo "<td>{$row['Key']}</td>";
    echo "</tr>";
}
echo "</table>";

// Check if admin user exists
echo "<h3>Admin Users:</h3>";
$result = $conn->query("SELECT id, admin_username, admin_email, full_name, created_at FROM admin_users");

if ($result->num_rows == 0) {
    echo "<p style='color:red;'>❌ No admin users found!</p>";
    echo "<p><strong>Fix:</strong> Run FIX_ADMIN_USER.sql in phpMyAdmin</p>";
} else {
    echo "<table border='1' cellpadding='5'>";
    echo "<tr><th>ID</th><th>Username</th><th>Email</th><th>Full Name</th><th>Created</th></tr>";
    while ($row = $result->fetch_assoc()) {
        echo "<tr>";
        echo "<td>{$row['id']}</td>";
        echo "<td>{$row['admin_username']}</td>";
        echo "<td>{$row['admin_email']}</td>";
        echo "<td>{$row['full_name']}</td>";
        echo "<td>{$row['created_at']}</td>";
        echo "</tr>";
    }
    echo "</table>";
    echo "<p style='color:green;'>✅ Admin users found</p>";
}

// Test password hash
echo "<h3>Password Test:</h3>";
$test_password = 'admin123';
$hash = '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi';
if (password_verify($test_password, $hash)) {
    echo "<p style='color:green;'>✅ Password 'admin123' matches the hash</p>";
} else {
    echo "<p style='color:red;'>❌ Password 'admin123' does NOT match the hash</p>";
}

echo "<hr>";
echo "<h3>Summary:</h3>";
echo "<ul>";
echo "<li><strong>Default Username:</strong> admin</li>";
echo "<li><strong>Default Password:</strong> admin123</li>";
echo "<li><strong>Login URL:</strong> <a href='admin_login.php'>admin_login.php</a></li>";
echo "</ul>";

echo "<hr>";
echo "<p><strong>If admin user doesn't exist:</strong></p>";
echo "<ol>";
echo "<li>Open phpMyAdmin</li>";
echo "<li>Select 'edm_store' database</li>";
echo "<li>Click 'Import' tab</li>";
echo "<li>Choose file: FIX_ADMIN_USER.sql</li>";
echo "<li>Click 'Go'</li>";
echo "</ol>";
?>
