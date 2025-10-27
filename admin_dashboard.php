<?php
// admin_dashboard.php - Admin control panel
require_once 'check_admin_auth.php';
requireAdminLogin();

$admin_username = getAdminUsername();
$admin_name = getAdminName();
$admin_id = getAdminId();

// Get statistics
require_once 'db.php';

$stats = [];

// Total users
$result = $conn->query("SELECT COUNT(*) as count FROM users WHERE is_admin=0");
$stats['total_users'] = $result->fetch_assoc()['count'];

// Total discounts
$result = $conn->query("SELECT COUNT(*) as count FROM discounts");
$stats['total_discounts'] = $result->fetch_assoc()['count'];

// Active discounts
$result = $conn->query("SELECT COUNT(*) as count FROM discounts WHERE used=0");
$stats['active_discounts'] = $result->fetch_assoc()['count'];

// Total minigame completions
$result = $conn->query("SELECT COUNT(*) as count FROM minigame_progress WHERE completed=1");
$stats['total_completions'] = $result->fetch_assoc()['count'];
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Dashboard - Balen City RP</title>
    <link rel="stylesheet" href="style.css">
    <style>
        .admin-header {
            background: linear-gradient(135deg, #ff0064, #ff6b6b);
            padding: 20px;
            margin-bottom: 30px;
            border-radius: 10px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .admin-header h1 {
            margin: 0;
            color: #fff;
        }
        .admin-nav {
            display: flex;
            gap: 15px;
            margin-bottom: 30px;
        }
        .admin-nav a {
            padding: 12px 25px;
            background: rgba(0, 240, 255, 0.1);
            border: 2px solid #00f0ff;
            border-radius: 25px;
            color: #00f0ff;
            text-decoration: none;
            font-weight: 600;
            transition: all 0.3s ease;
        }
        .admin-nav a:hover {
            background: #00f0ff;
            color: #000;
            transform: translateY(-2px);
        }
        .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin-bottom: 40px;
        }
        .stat-card {
            background: rgba(0, 0, 0, 0.6);
            padding: 30px;
            border-radius: 15px;
            border: 2px solid rgba(0, 240, 255, 0.3);
            text-align: center;
        }
        .stat-card .icon {
            font-size: 48px;
            margin-bottom: 15px;
        }
        .stat-card .number {
            font-size: 36px;
            font-weight: 700;
            color: #00f0ff;
            margin-bottom: 10px;
        }
        .stat-card .label {
            color: #888;
            font-size: 14px;
        }
        .admin-section {
            background: rgba(0, 0, 0, 0.6);
            padding: 30px;
            border-radius: 15px;
            border: 2px solid rgba(0, 240, 255, 0.3);
            margin-bottom: 30px;
        }
        .admin-section h2 {
            color: #00f0ff;
            margin-bottom: 20px;
        }
        .user-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
        }
        .user-table th {
            background: rgba(0, 240, 255, 0.1);
            padding: 15px;
            text-align: left;
            color: #00f0ff;
            border-bottom: 2px solid #00f0ff;
        }
        .user-table td {
            padding: 15px;
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }
        .user-table tr:hover {
            background: rgba(0, 240, 255, 0.05);
        }
        .btn-action {
            padding: 8px 15px;
            margin: 2px;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-weight: 600;
            transition: all 0.3s ease;
        }
        .btn-reset-games {
            background: #ffa500;
            color: #000;
        }
        .btn-reset-discount {
            background: #ff6b6b;
            color: #fff;
        }
        .btn-reset-all {
            background: #ff0064;
            color: #fff;
        }
        .btn-action:hover {
            transform: scale(1.05);
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
        }
    </style>
</head>
<body>
    <div style="max-width: 1400px; margin: 0 auto; padding: 20px;">
        <div class="admin-header">
            <div>
                <h1>👑 Admin Dashboard</h1>
                <p style="margin: 5px 0 0 0; color: rgba(255,255,255,0.8);">Welcome, <?php echo htmlspecialchars($admin_name); ?> (@<?php echo htmlspecialchars($admin_username); ?>)</p>
            </div>
            <div>
                <a href="admin_logout.php" class="btn-logout">Logout</a>
            </div>
        </div>

        <div class="admin-nav">
            <a href="admin_dashboard.php">📊 Dashboard</a>
            <a href="shop.php">🛒 Go to Shop</a>
            <a href="minigames.php">🎮 Minigames</a>
            <a href="backup_database.php">💾 Backup Database</a>
            <a href="test_system.php">🧪 System Test</a>
        </div>

        <div class="stats-grid">
            <div class="stat-card">
                <div class="icon">👥</div>
                <div class="number"><?php echo $stats['total_users']; ?></div>
                <div class="label">Total Users</div>
            </div>
            <div class="stat-card">
                <div class="icon">🎟️</div>
                <div class="number"><?php echo $stats['total_discounts']; ?></div>
                <div class="label">Total Discounts</div>
            </div>
            <div class="stat-card">
                <div class="icon">✅</div>
                <div class="number"><?php echo $stats['active_discounts']; ?></div>
                <div class="label">Active Discounts</div>
            </div>
            <div class="stat-card">
                <div class="icon">🎮</div>
                <div class="number"><?php echo $stats['total_completions']; ?></div>
                <div class="label">Games Completed</div>
            </div>
        </div>

        <div class="admin-section">
            <h2>👥 User Management</h2>
            <div id="userListContainer">
                <p style="text-align: center; color: #888;">Loading users...</p>
            </div>
        </div>

        <!-- Inventory Management Section -->
        <div class="admin-section">
            <h2>📦 Inventory Management</h2>
            
            <!-- Category Tabs -->
            <div style="display: flex; gap: 10px; margin-bottom: 20px;">
                <button onclick="switchCategory('cars')" id="tab-cars" class="category-tab active">🚗 Cars</button>
                <button onclick="switchCategory('housing')" id="tab-housing" class="category-tab">🏠 Housing</button>
                <button onclick="switchCategory('business')" id="tab-business" class="category-tab">💼 Business</button>
            </div>

            <!-- Add New Item Form -->
            <div style="background: rgba(0, 240, 255, 0.05); padding: 20px; border-radius: 10px; margin-bottom: 30px;">
                <h3 style="color: #00f0ff; margin-bottom: 15px;">➕ Add New <span id="categoryLabel">Car</span></h3>
                <form id="addItemForm" style="display: grid; gap: 15px;">
                    <input type="text" id="itemName" placeholder="Item Name" required style="padding: 12px; background: rgba(0,0,0,0.5); border: 2px solid #00f0ff; border-radius: 8px; color: #fff;">
                    
                    <select id="itemCategory" required style="padding: 12px; background: rgba(0,0,0,0.5); border: 2px solid #00f0ff; border-radius: 8px; color: #fff; cursor: pointer;">
                        <option value="">Select Category</option>
                        <!-- Options will be populated by JavaScript based on current tab -->
                    </select>
                    
                    <input type="number" id="itemPrice" placeholder="Price" required style="padding: 12px; background: rgba(0,0,0,0.5); border: 2px solid #00f0ff; border-radius: 8px; color: #fff;">
                    
                    <!-- Image Upload Options -->
                    <div style="background: rgba(0,0,0,0.3); padding: 15px; border-radius: 8px; border: 2px solid rgba(0,240,255,0.3);">
                        <label style="color: #00f0ff; font-weight: 600; margin-bottom: 10px; display: block;">📷 Image:</label>
                        
                        <div style="display: flex; gap: 20px; margin-bottom: 15px;">
                            <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                                <input type="radio" name="imageType" value="url" checked onchange="toggleImageInput()">
                                <span style="color: #fff;">🔗 Image URL</span>
                            </label>
                            <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                                <input type="radio" name="imageType" value="upload" onchange="toggleImageInput()">
                                <span style="color: #fff;">📁 Upload from Device</span>
                            </label>
                        </div>
                        
                        <div id="urlInputContainer">
                            <input type="text" id="itemImage" placeholder="Enter Image URL (e.g., https://example.com/image.jpg)" style="width: 100%; padding: 12px; background: rgba(0,0,0,0.5); border: 2px solid #00f0ff; border-radius: 8px; color: #fff;">
                        </div>
                        
                        <div id="uploadInputContainer" style="display: none;">
                            <input type="file" id="itemImageFile" accept="image/*" onchange="previewImage(this)" style="width: 100%; padding: 12px; background: rgba(0,0,0,0.5); border: 2px solid #00f0ff; border-radius: 8px; color: #fff; cursor: pointer;">
                            <div id="imagePreview" style="margin-top: 15px; text-align: center;"></div>
                        </div>
                    </div>
                    
                    <textarea id="itemDescription" placeholder="Description" rows="3" style="padding: 12px; background: rgba(0,0,0,0.5); border: 2px solid #00f0ff; border-radius: 8px; color: #fff; resize: vertical;"></textarea>
                    
                    <button type="submit" id="submitBtn" style="padding: 15px; background: linear-gradient(135deg, #00ff88, #00cc6a); border: none; border-radius: 30px; color: #000; font-weight: 700; cursor: pointer; font-size: 16px;">
                        ➕ Add Item
                    </button>
                </form>
            </div>

            <!-- Items List -->
            <div id="itemsListContainer">
                <p style="text-align: center; color: #888;">Loading items...</p>
            </div>
        </div>
    </div>

    <style>
        .category-tab {
            padding: 12px 25px;
            background: rgba(0, 240, 255, 0.1);
            border: 2px solid #00f0ff;
            border-radius: 25px;
            color: #00f0ff;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
        }
        .category-tab:hover {
            background: rgba(0, 240, 255, 0.2);
            transform: translateY(-2px);
        }
        .category-tab.active {
            background: #00f0ff;
            color: #000;
        }
        .item-card {
            background: rgba(0, 0, 0, 0.4);
            border: 2px solid rgba(0, 240, 255, 0.2);
            border-radius: 10px;
            padding: 20px;
            margin-bottom: 15px;
            display: grid;
            grid-template-columns: 100px 1fr auto;
            gap: 20px;
            align-items: center;
        }
        .item-card:hover {
            border-color: #00f0ff;
            background: rgba(0, 240, 255, 0.05);
        }
        .item-image {
            width: 100px;
            height: 70px;
            object-fit: cover;
            border-radius: 8px;
            border: 2px solid rgba(0, 240, 255, 0.3);
        }
        .item-info h4 {
            color: #00f0ff;
            margin: 0 0 5px 0;
        }
        .item-info p {
            color: #888;
            margin: 3px 0;
            font-size: 14px;
        }
        .item-actions {
            display: flex;
            gap: 10px;
        }
        .btn-edit {
            padding: 10px 20px;
            background: #ffa500;
            color: #000;
            border: none;
            border-radius: 20px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
        }
        .btn-delete {
            padding: 10px 20px;
            background: #ff0064;
            color: #fff;
            border: none;
            border-radius: 20px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
        }
        .btn-edit:hover, .btn-delete:hover {
            transform: scale(1.05);
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
        }
    </style>

    <script>
        window.ADMIN_DATA = {
            admin_id: <?php echo $admin_id; ?>,
            admin_username: '<?php echo addslashes($admin_username); ?>',
            admin_name: '<?php echo addslashes($admin_name); ?>',
            is_admin: true
        };

        // Load users
        async function loadUsers() {
            try {
                const response = await fetch('api_admin_get_users.php');
                const data = await response.json();
                
                if (data.users && data.users.length > 0) {
                    const html = `
                        <table class="user-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Username</th>
                                    <th>Email</th>
                                    <th>Completed Games</th>
                                    <th>Active Discount</th>
                                    <th>Game Lock Status</th>
                                    <th>Registered</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${data.users.map(user => {
                                    const isLocked = user.locked_until && new Date(user.locked_until) > new Date();
                                    const lockStatus = isLocked 
                                        ? `🔒 Locked until ${new Date(user.locked_until).toLocaleString()}`
                                        : '✅ Unlocked';
                                    const lockColor = isLocked ? '#ff6b6b' : '#00ff88';
                                    
                                    return `
                                    <tr>
                                        <td>${user.id}</td>
                                        <td>${user.username}</td>
                                        <td>${user.email}</td>
                                        <td>${user.completed_games || 0}</td>
                                        <td>${user.active_discount || 0}%</td>
                                        <td style="color: ${lockColor}; font-weight: 600;">${lockStatus}</td>
                                        <td>${new Date(user.created_at).toLocaleDateString()}</td>
                                        <td>
                                            ${isLocked ? `<button onclick="unlockGames(${user.id})" class="btn-action" style="background: #00ff88; color: #000;">🔓 Unlock Games</button>` : ''}
                                            <button onclick="resetUserData(${user.id}, 'minigames')" class="btn-action btn-reset-games">Reset Games</button>
                                            <button onclick="resetUserData(${user.id}, 'discounts')" class="btn-action btn-reset-discount">Reset Discount</button>
                                            <button onclick="resetUserData(${user.id}, 'all')" class="btn-action btn-reset-all">Reset All</button>
                                        </td>
                                    </tr>
                                `;
                                }).join('')}
                            </tbody>
                        </table>
                    `;
                    document.getElementById('userListContainer').innerHTML = html;
                } else {
                    document.getElementById('userListContainer').innerHTML = '<p style="text-align: center; color: #888;">No users found.</p>';
                }
            } catch (error) {
                console.error('Error loading users:', error);
                document.getElementById('userListContainer').innerHTML = '<p style="text-align: center; color: #ff0064;">Error loading users.</p>';
            }
        }

        async function unlockGames(userId) {
            if (!confirm('Unlock games for this user? They will be able to play immediately.')) return;
            
            try {
                const response = await fetch('api_admin_unlock_games.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ user_id: userId })
                });
                
                const data = await response.json();
                
                if (data.ok) {
                    alert('✅ Games unlocked successfully!');
                    loadUsers();
                } else {
                    alert('❌ Error: ' + (data.error || 'Unknown error'));
                }
            } catch (error) {
                console.error('Error unlocking games:', error);
                alert('❌ Error unlocking games: ' + error.message);
            }
        }

        async function resetUserData(userId, resetType) {
            const confirmMsg = resetType === 'all' 
                ? 'Reset ALL data (minigames + discounts + locks) for this user?' 
                : `Reset ${resetType} for this user?`;
                
            if (!confirm(confirmMsg)) return;
            
            console.log('Resetting user data:', { userId, resetType });
            
            try {
                const response = await fetch('api_admin_reset_user.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ user_id: userId, reset_type: resetType })
                });
                
                console.log('Response status:', response.status);
                
                const responseText = await response.text();
                console.log('Response text:', responseText);
                
                let data;
                try {
                    data = JSON.parse(responseText);
                } catch (e) {
                    console.error('JSON parse error:', e);
                    alert('❌ Server error. Check console for details.');
                    return;
                }
                
                console.log('Parsed data:', data);
                
                if (data.ok) {
                    alert(`✅ User data reset successfully!\n\nAffected rows: ${data.affected_rows || 'N/A'}`);
                    loadUsers();
                } else {
                    alert('❌ Error: ' + (data.error || 'Unknown error'));
                }
            } catch (error) {
                console.error('Error resetting user data:', error);
                alert('❌ Error resetting user data: ' + error.message);
            }
        }

        // Load users on page load
        loadUsers();

        // ============================================
        // INVENTORY MANAGEMENT
        // ============================================
        let currentCategory = 'cars';
        let uploadedImageData = null;

        // Toggle between URL and Upload input
        function toggleImageInput() {
            const imageType = document.querySelector('input[name="imageType"]:checked').value;
            const urlContainer = document.getElementById('urlInputContainer');
            const uploadContainer = document.getElementById('uploadInputContainer');
            
            if (imageType === 'url') {
                urlContainer.style.display = 'block';
                uploadContainer.style.display = 'none';
                document.getElementById('itemImage').required = true;
                document.getElementById('itemImageFile').required = false;
                uploadedImageData = null;
            } else {
                urlContainer.style.display = 'none';
                uploadContainer.style.display = 'block';
                document.getElementById('itemImage').required = false;
                document.getElementById('itemImageFile').required = true;
            }
        }

        // Preview uploaded image
        function previewImage(input) {
            const preview = document.getElementById('imagePreview');
            
            if (input.files && input.files[0]) {
                const reader = new FileReader();
                
                reader.onload = function(e) {
                    uploadedImageData = e.target.result;
                    preview.innerHTML = `
                        <div style="position: relative; display: inline-block;">
                            <img src="${e.target.result}" style="max-width: 300px; max-height: 200px; border-radius: 8px; border: 2px solid #00f0ff;">
                            <p style="color: #00ff88; margin-top: 10px;">✅ Image ready to upload</p>
                        </div>
                    `;
                };
                
                reader.readAsDataURL(input.files[0]);
            }
        }

        function switchCategory(category) {
            currentCategory = category;
            
            // Update active tab
            document.querySelectorAll('.category-tab').forEach(tab => {
                tab.classList.remove('active');
            });
            document.getElementById('tab-' + category).classList.add('active');
            
            // Update form label
            const labels = {
                'cars': 'Car',
                'housing': 'House',
                'business': 'Business'
            };
            document.getElementById('categoryLabel').textContent = labels[category];
            
            // Update category dropdown options
            updateCategoryDropdown(category);
            
            // Load items for this category
            loadItems(category);
        }

        function updateCategoryDropdown(category) {
            const categorySelect = document.getElementById('itemCategory');
            const categories = {
                'cars': [
                    { value: 'sports', label: 'Sports' },
                    { value: 'luxury', label: 'Luxury' },
                    { value: 'suv', label: 'SUV' },
                    { value: 'classic', label: 'Classic' },
                    { value: 'electric', label: 'Electric' },
                    { value: 'muscle', label: 'Muscle' }
                ],
                'housing': [
                    { value: 'apartment', label: 'Apartment' },
                    { value: 'house', label: 'House' },
                    { value: 'villa', label: 'Villa' },
                    { value: 'penthouse', label: 'Penthouse' },
                    { value: 'mansion', label: 'Mansion' },
                    { value: 'condo', label: 'Condo' }
                ],
                'business': [
                    { value: 'office', label: 'Office' },
                    { value: 'warehouse', label: 'Warehouse' },
                    { value: 'retail', label: 'Retail Store' },
                    { value: 'restaurant', label: 'Restaurant' },
                    { value: 'garage', label: 'Garage' },
                    { value: 'factory', label: 'Factory' }
                ]
            };
            
            categorySelect.innerHTML = '<option value="">Select Category</option>';
            categories[category].forEach(cat => {
                const option = document.createElement('option');
                option.value = cat.value;
                option.textContent = cat.label;
                categorySelect.appendChild(option);
            });
        }

        async function loadItems(category) {
            try {
                const response = await fetch(`api_admin_get_items.php?category=${category}`);
                const data = await response.json();
                
                const container = document.getElementById('itemsListContainer');
                
                if (data.items && data.items.length > 0) {
                    container.innerHTML = data.items.map(item => `
                        <div class="item-card">
                            <img src="${item.image_url}" alt="${item.name}" class="item-image" onerror="this.src='https://via.placeholder.com/100x70?text=No+Image'">
                            <div class="item-info">
                                <h4>${item.name}</h4>
                                <p><strong>Category:</strong> ${item.category} | <strong>Price:</strong> $${item.price.toLocaleString()}</p>
                                <p>${item.description || 'No description'}</p>
                            </div>
                            <div class="item-actions">
                                <button onclick="editItem(${item.id})" class="btn-edit">✏️ Edit</button>
                                <button onclick="deleteItem(${item.id}, '${item.name}')" class="btn-delete">🗑️ Delete</button>
                            </div>
                        </div>
                    `).join('');
                } else {
                    container.innerHTML = '<p style="text-align: center; color: #888;">No items found. Add your first item above!</p>';
                }
            } catch (error) {
                console.error('Error loading items:', error);
                document.getElementById('itemsListContainer').innerHTML = '<p style="text-align: center; color: #ff0064;">Error loading items.</p>';
            }
        }

        // Add new item
        document.getElementById('addItemForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const submitBtn = document.getElementById('submitBtn');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = '⏳ Uploading...';
            submitBtn.disabled = true;
            
            try {
                const imageType = document.querySelector('input[name="imageType"]:checked').value;
                let imageUrl = '';
                
                if (imageType === 'url') {
                    // Use URL directly
                    imageUrl = document.getElementById('itemImage').value;
                } else {
                    // Upload image first
                    if (!uploadedImageData) {
                        alert('❌ Please select an image to upload');
                        submitBtn.textContent = originalText;
                        submitBtn.disabled = false;
                        return;
                    }
                    
                    // Upload image
                    const uploadResponse = await fetch('api_upload_image.php', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ image: uploadedImageData })
                    });
                    
                    const uploadData = await uploadResponse.json();
                    
                    if (!uploadData.ok) {
                        alert('❌ Image upload failed: ' + uploadData.error);
                        submitBtn.textContent = originalText;
                        submitBtn.disabled = false;
                        return;
                    }
                    
                    imageUrl = uploadData.url;
                }
                
                // Add item with image URL
                const itemData = {
                    name: document.getElementById('itemName').value,
                    category: document.getElementById('itemCategory').value,
                    category_type: currentCategory,
                    price: parseInt(document.getElementById('itemPrice').value),
                    image_url: imageUrl,
                    description: document.getElementById('itemDescription').value
                };
                
                console.log('Sending item data:', itemData);
                
                const response = await fetch('api_admin_add_item.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(itemData)
                });
                
                console.log('Response status:', response.status, response.statusText);
                
                const responseText = await response.text();
                console.log('Response text:', responseText);
                
                let data;
                try {
                    data = JSON.parse(responseText);
                } catch (e) {
                    console.error('JSON parse error:', e);
                    alert('❌ Server returned invalid response. Check console for details.');
                    submitBtn.textContent = originalText;
                    submitBtn.disabled = false;
                    return;
                }
                
                console.log('Parsed data:', data);
                
                if (data.ok) {
                    alert('✅ Item added successfully!');
                    document.getElementById('addItemForm').reset();
                    document.getElementById('imagePreview').innerHTML = '';
                    uploadedImageData = null;
                    toggleImageInput(); // Reset to URL input
                    loadItems(currentCategory);
                } else {
                    let errorMsg = '❌ Error: ' + (data.error || 'Unknown error');
                    if (data.debug) {
                        console.error('Debug info:', data.debug);
                        errorMsg += '\n\nCheck browser console for details.';
                    }
                    alert(errorMsg);
                }
            } catch (error) {
                console.error('Error adding item:', error);
                alert('❌ Error adding item: ' + error.message + '\n\nCheck browser console for details.');
            } finally {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        });

        // Edit item
        async function editItem(itemId) {
            try {
                const response = await fetch(`api_admin_get_item.php?id=${itemId}`);
                const data = await response.json();
                
                if (data.item) {
                    const item = data.item;
                    const newName = prompt('Item Name:', item.name);
                    if (!newName) return;
                    
                    const newCategory = prompt('Category:', item.category);
                    if (!newCategory) return;
                    
                    const newPrice = prompt('Price:', item.price);
                    if (!newPrice) return;
                    
                    const newImage = prompt('Image URL:', item.image_url);
                    if (!newImage) return;
                    
                    const newDescription = prompt('Description:', item.description);
                    if (newDescription === null) return;
                    
                    const updateData = {
                        id: itemId,
                        name: newName,
                        category: newCategory,
                        price: parseInt(newPrice),
                        image_url: newImage,
                        description: newDescription
                    };
                    
                    const updateResponse = await fetch('api_admin_update_item.php', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(updateData)
                    });
                    
                    const updateResult = await updateResponse.json();
                    
                    if (updateResult.ok) {
                        alert('✅ Item updated successfully!');
                        loadItems(currentCategory);
                    } else {
                        alert('❌ Error: ' + updateResult.error);
                    }
                }
            } catch (error) {
                console.error('Error editing item:', error);
                alert('❌ Error editing item');
            }
        }

        // Delete item
        async function deleteItem(itemId, itemName) {
            if (!confirm(`Are you sure you want to delete "${itemName}"?`)) return;
            
            try {
                const response = await fetch('api_admin_delete_item.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ id: itemId })
                });
                
                const data = await response.json();
                
                if (data.ok) {
                    alert('✅ Item deleted successfully!');
                    loadItems(currentCategory);
                } else {
                    alert('❌ Error: ' + data.error);
                }
            } catch (error) {
                console.error('Error deleting item:', error);
                alert('❌ Error deleting item');
            }
        }

        // Load cars by default and initialize category dropdown
        updateCategoryDropdown('cars');
        loadItems('cars');
    </script>
</body>
</html>
