<?php
// check_admin_auth.php - Admin authentication middleware
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

function isAdminLoggedIn() {
    return isset($_SESSION['admin_id']) && isset($_SESSION['admin_username']) && isset($_SESSION['is_admin']) && $_SESSION['is_admin'] == 1;
}

function requireAdminLogin() {
    if (!isAdminLoggedIn()) {
        header("Location: admin_login.php");
        exit;
    }
}

function getAdminId() {
    return $_SESSION['admin_id'] ?? null;
}

function getAdminUsername() {
    return $_SESSION['admin_username'] ?? null;
}

function getAdminName() {
    return $_SESSION['admin_name'] ?? $_SESSION['admin_username'] ?? 'Admin';
}

function getAdminEmail() {
    return $_SESSION['admin_email'] ?? null;
}
