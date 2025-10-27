<?php
// shop.php - Protected shop page (Optimized)
// Enable output buffering for better performance
ob_start();

require_once 'config.php';
require_once 'check_auth.php';
requireLogin(); // Redirect to login if not authenticated

$username = getUsername();
$user_id = getUserId();
?>
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>BALEN CITY ROLEPLAY EDM SESSION</title>
    <link rel="stylesheet" href="style.css" />
    <!-- Set debug mode from PHP config -->
    <script>
      window.DEBUG_MODE = <?php echo DEBUG_MODE ? 'true' : 'false'; ?>;
    </script>
  </head>
  <body>
    <header>
      <div class="header-nav">
        <div class="home-btn-group">
          <a href="home.html" class="home-btn">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
              <polyline points="9 22 9 12 15 12 15 22"></polyline>
            </svg>
            Home
          </a>
          <a href="minigames.php" class="home-btn">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="2" y="7" width="20" height="15" rx="2" ry="2"></rect>
              <polyline points="17 2 12 7 7 2"></polyline>
            </svg>
            Mini Games To Get exclusive Discount
          </a>
        </div>
        <div class="user-info">
          <span>👤 <?php echo htmlspecialchars($username); ?></span>
          <a href="logout.php" class="btn-logout">Logout</a>
        </div>
      </div>
      <h1><span style="visibility:hidden;">InvisibleWord</span></h1>

      <h1>BALEN CITY ROLEPLAY</h1>
      <h2>EDM SESSION</h2>
      <div class="header-actions">
        <div class="session-tabs">
          <button class="session-tab active" data-session="cars">🚗 Cars</button>
          <button class="session-tab" data-session="housing">🏠 Housing</button>
          <button class="session-tab" data-session="business">💼 Business</button>
        </div>
        <button id="cartBtn" class="btn">🛒 Cart (<span id="cartCount">0</span>)</button>
      </div>
    </header>

    <?php if (isAdmin()): ?>
    <button id="adminBtn" class="admin-fab" title="Admin Panel">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M12 15a3 3 0 100-6 3 3 0 000 6z" />
        <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" />
      </svg>
    </button>
    <?php endif; ?>

    <main id="mainContent">
      <div class="filters">
        <input type="text" id="searchInput" placeholder="Search items..." />
        <select id="categoryFilter">
          <option value="">All Categories</option>
          <option value="sports">Sports</option>
          <option value="luxury">Luxury</option>
          <option value="suv">SUV</option>
          <option value="classic">Classic</option>
        </select>
        <select id="priceFilter">
          <option value="">All Prices</option>
          <option value="low">Low to High</option>
          <option value="high">High to Low</option>
        </select>
      </div>

      <div id="itemsGrid" class="items-grid"></div>
    </main>

    <!-- Cart Modal -->
    <div id="cartModal" class="modal">
      <div class="modal-content">
        <span class="close">&times;</span>
        <h2>Your Cart</h2>
        <div id="cartIngameName" style="font-weight: 700; margin-bottom: 10px">
          In-game: <?php echo htmlspecialchars($username); ?>
        </div>
        <div id="cartItems"></div>
        <div class="cart-footer">
          <a href="https://discord.com/channels/1145849168577974363/1146286409028751440" target="_blank" class="btn btn-primary" id="discordBtn">
  Go to Discord for More Info
</a>

          <!-- <button id="clearCartBtn" class="btn btn-secondary">Get token</button> -->
        </div>
      </div>
    </div>

    <?php if (isAdmin()): ?>
    <!-- Admin Modal -->
    <div id="adminModal" class="modal">
      <div class="modal-content">
        <span class="close">&times;</span>
        <h2>Admin Panel</h2>
        <div id="adminPanel">
          <!-- Admin Session Tabs -->
          <div class="admin-tabs">
            <button class="admin-tab active" data-type="cars">🚗 Cars</button>
            <button class="admin-tab" data-type="housing">🏠 Housing</button>
            <button class="admin-tab" data-type="business">💼 Business</button>
          </div>

          <h3 id="adminFormTitle">Add New Car</h3>
          <form id="addItemForm">
            <input type="text" id="itemName" placeholder="Name" required />
            <div class="image-upload-section">
              <label class="upload-label">Image:</label>
              <div class="upload-options">
                <label class="radio-option">
                  <input type="radio" name="imageType" value="url" checked />
                  <span>Image URL</span>
                </label>
                <label class="radio-option">
                  <input type="radio" name="imageType" value="upload" />
                  <span>Upload from Device</span>
                </label>
              </div>
              <input type="text" id="itemImage" placeholder="Enter Image URL" required />
              <div id="imageUploadContainer" style="display: none">
                <input type="file" id="itemImageFile" accept="image/*" />
                <div id="imagePreview"></div>
              </div>
            </div>
            <select id="itemCategory" required>
              <option value="">Select Category</option>
            </select>
            <input type="number" id="itemPrice" placeholder="Price" required />
            <textarea id="itemDescription" placeholder="Description" required></textarea>
            <button type="submit" class="btn btn-primary" id="submitItemBtn">Add Car</button>
          </form>
          <h3 id="adminManageTitle">Manage Cars</h3>
          <div id="adminItemsList"></div>

          <!-- Admin User Management -->
          <div class="admin-user-section">
            <h3>User Management</h3>
            <div id="userList"></div>
          </div>
        </div>
      </div>
    </div>
    <?php endif; ?>

    <!-- View More Modal -->
    <div id="viewMoreModal" class="modal">
      <div class="modal-content view-more-modal">
        <span class="close">&times;</span>
        <div id="viewMoreContent"></div>
      </div>
    </div>

    <!-- Back to Top Button -->
    <button id="backToTop" class="back-to-top" title="Back to top">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polyline points="18 15 12 9 6 15"></polyline>
      </svg>
    </button>

    <!-- Discord Notification Indicator -->
    <div id="discordIndicator" class="discord-indicator" title="Sending to Discord...">
      <svg viewBox="0 0 71 55" xmlns="http://www.w3.org/2000/svg">
        <path d="M60.1045 4.8978C55.5792 2.8214 50.7265 1.2916 45.6527 0.41542C45.5603 0.39851 45.468 0.440769 45.4204 0.525289C44.7963 1.6353 44.105 3.0834 43.6209 4.2216C38.1637 3.4046 32.7345 3.4046 27.3892 4.2216C26.905 3.0581 26.1886 1.6353 25.5617 0.525289C25.5141 0.443589 25.4218 0.40133 25.3294 0.41542C20.2584 1.2888 15.4057 2.8186 10.8776 4.8978C10.8384 4.9147 10.8048 4.9429 10.7825 4.9795C1.57795 18.7309 -0.943561 32.1443 0.293408 45.3914C0.299005 45.4562 0.335386 45.5182 0.385761 45.5576C6.45866 50.0174 12.3413 52.7249 18.1147 54.5195C18.2071 54.5477 18.305 54.5139 18.3638 54.4378C19.7295 52.5728 20.9469 50.6063 21.9907 48.5383C22.0523 48.4172 21.9935 48.2735 21.8676 48.2256C19.9366 47.4931 18.0979 46.6 16.3292 45.5858C16.1893 45.5041 16.1781 45.304 16.3068 45.2082C16.679 44.9293 17.0513 44.6391 17.4067 44.3461C17.471 44.2926 17.5606 44.2813 17.6362 44.3151C29.2558 49.6202 41.8354 49.6202 53.3179 44.3151C53.3935 44.2785 53.4831 44.2898 53.5502 44.3433C53.9057 44.6363 54.2779 44.9293 54.6529 45.2082C54.7816 45.304 54.7732 45.5041 54.6333 45.5858C52.8646 46.6197 51.0259 47.4931 49.0921 48.2228C48.9662 48.2707 48.9102 48.4172 48.9718 48.5383C50.038 50.6034 51.2554 52.5699 52.5959 54.435C52.6519 54.5139 52.7526 54.5477 52.845 54.5195C58.6464 52.7249 64.529 50.0174 70.6019 45.5576C70.6551 45.5182 70.6887 45.459 70.6943 45.3942C72.1747 30.0791 68.2147 16.7757 60.1968 4.9823C60.1772 4.9429 60.1437 4.9147 60.1045 4.8978ZM23.7259 37.3253C20.2276 37.3253 17.3451 34.1136 17.3451 30.1693C17.3451 26.225 20.1717 23.0133 23.7259 23.0133C27.308 23.0133 30.1626 26.2532 30.1066 30.1693C30.1066 34.1136 27.28 37.3253 23.7259 37.3253ZM47.3178 37.3253C43.8196 37.3253 40.9371 34.1136 40.9371 30.1693C40.9371 26.225 43.7636 23.0133 47.3178 23.0133C50.9 23.0133 53.7545 26.2532 53.6986 30.1693C53.6986 34.1136 50.9 37.3253 47.3178 37.3253Z" />
      </svg>
    </div>

    <script>
      // Pass PHP session data to JavaScript
      window.USER_DATA = {
        user_id: <?php echo $user_id; ?>,
        username: '<?php echo addslashes($username); ?>',
        is_admin: <?php echo isAdmin() ? 'true' : 'false'; ?>
      };
    </script>
    <script src="database.js"></script>
    <script src="shop-items-loader.js"></script>
    <script src="app.js"></script>
    <script src="shop-auth.js"></script>
    <script src="fix-shop.js"></script>
    <script src="cart-discount.js"></script>
  </body>
</html>
