// App state
let isAdminLoggedIn = false;
let currentSession = "cars";
let adminSession = "cars";

// DOM Elements
const itemsGrid = document.getElementById("itemsGrid");
const cartBtn = document.getElementById("cartBtn");
const adminBtn = document.getElementById("adminBtn");
const cartModal = document.getElementById("cartModal");
const adminModal = document.getElementById("adminModal");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const priceFilter = document.getElementById("priceFilter");
const discordBtn = document.getElementById("discordBtn");

// Initialize
DB.CURRENT_SESSION = currentSession;
renderItems();
updateCartCount();
showDiscountBanner();

// Session Tab Switching
document.querySelectorAll(".session-tab").forEach((tab) => {
  tab.addEventListener("click", function () {
    document
      .querySelectorAll(".session-tab")
      .forEach((t) => t.classList.remove("active"));
    this.classList.add("active");
    currentSession = this.dataset.session;
    DB.CURRENT_SESSION = currentSession;
    updateCategoryFilter();
    renderItems();
  });
});

// Admin Tab Switching
document.querySelectorAll(".admin-tab").forEach((tab) => {
  tab.addEventListener("click", function () {
    document
      .querySelectorAll(".admin-tab")
      .forEach((t) => t.classList.remove("active"));
    this.classList.add("active");
    adminSession = this.dataset.type;
    updateAdminForm();
    renderAdminItems();
  });
});

// Update category filter based on session
function updateCategoryFilter() {
  const categories = {
    cars: [
      { value: "sports", label: "Sports" },
      { value: "luxury", label: "Luxury" },
      { value: "suv", label: "SUV" },
      { value: "classic", label: "Classic" },
    ],
    housing: [
      { value: "apartment", label: "Apartment" },
      { value: "house", label: "House" },
      { value: "villa", label: "Villa" },
      { value: "mansion", label: "Mansion" },
    ],
    business: [
      { value: "restaurant", label: "Restaurant" },
      { value: "automotive", label: "Automotive" },
      { value: "entertainment", label: "Entertainment" },
      { value: "retail", label: "Retail" },
      { value: "fitness", label: "Fitness" },
      { value: "storage", label: "Storage" },
    ],
  };

  categoryFilter.innerHTML = '<option value="">All Categories</option>';
  categories[currentSession].forEach((cat) => {
    const option = document.createElement("option");
    option.value = cat.value;
    option.textContent = cat.label;
    categoryFilter.appendChild(option);
  });
}

// Update admin form based on admin session
function updateAdminForm() {
  const categories = {
    cars: [
      { value: "sports", label: "Sports" },
      { value: "luxury", label: "Luxury" },
      { value: "suv", label: "SUV" },
      { value: "classic", label: "Classic" },
    ],
    housing: [
      { value: "apartment", label: "Apartment" },
      { value: "house", label: "House" },
      { value: "villa", label: "Villa" },
      { value: "mansion", label: "Mansion" },
    ],
    business: [
      { value: "restaurant", label: "Restaurant" },
      { value: "automotive", label: "Automotive" },
      { value: "entertainment", label: "Entertainment" },
      { value: "retail", label: "Retail" },
      { value: "fitness", label: "Fitness" },
      { value: "storage", label: "Storage" },
    ],
  };

  const titles = {
    cars: "Add New Car",
    housing: "Add New Property",
    business: "Add New Business",
  };

  const manageTitles = {
    cars: "Manage Cars",
    housing: "Manage Housing",
    business: "Manage Business",
  };

  const buttonTexts = {
    cars: "Add Car",
    housing: "Add Property",
    business: "Add Business",
  };

  document.getElementById("adminFormTitle").textContent = titles[adminSession];
  document.getElementById("adminManageTitle").textContent =
    manageTitles[adminSession];
  document.getElementById("submitItemBtn").textContent =
    buttonTexts[adminSession];

  const itemCategory = document.getElementById("itemCategory");
  itemCategory.innerHTML = '<option value="">Select Category</option>';
  categories[adminSession].forEach((cat) => {
    const option = document.createElement("option");
    option.value = cat.value;
    option.textContent = cat.label;
    itemCategory.appendChild(option);
  });
}

// Event Listeners
cartBtn.addEventListener("click", openCart);
if (adminBtn) {
  adminBtn.addEventListener("click", openAdmin);
}
searchInput.addEventListener("input", renderItems);
categoryFilter.addEventListener("change", renderItems);
priceFilter.addEventListener("change", renderItems);

if (discordBtn) {
  discordBtn.addEventListener("click", async () => {
    console.log("🔵 Discord button clicked!");
    const cart = DB.getCart();
    console.log("🛒 Current cart:", cart);

    if (cart.length === 0) {
      showNotification("Your cart is empty! Add items first.", "info");
      return;
    }

    // Show loading indicator
    showDiscordIndicator();
    discordBtn.disabled = true;
    discordBtn.textContent = "Sending...";

    try {
      // Send cart notification to Discord
      await sendCartToDiscord(cart);
      showNotification("Cart sent to Discord successfully! 🎉", "success");

      // Open Discord after sending
      setTimeout(() => {
        window.open("https://discord.gg/balencity", "_blank");
      }, 500);
    } catch (error) {
      console.error("❌ Error sending cart to Discord:", error);
      showNotification(
        "Failed to send cart to Discord. Please try again.",
        "error"
      );
    } finally {
      discordBtn.disabled = false;
      discordBtn.textContent = "Go to Discord for More Info";
    }
  });
} else {
  console.error("❌ Discord button not found!");
}

document.getElementById("loginBtn").addEventListener("click", adminLogin);
document.getElementById("addItemForm").addEventListener("submit", addItem);
document.getElementById("clearCartBtn").addEventListener("click", clearCart);

// Admin Reset Buttons (will be attached when admin panel opens)
function attachResetButtonListeners() {
  const resetMinigamesBtn = document.getElementById("resetMinigamesBtn");
  const resetDiscountsBtn = document.getElementById("resetDiscountsBtn");

  if (resetMinigamesBtn && !resetMinigamesBtn.hasAttribute("data-listener")) {
    resetMinigamesBtn.addEventListener("click", resetMinigamesLock);
    resetMinigamesBtn.setAttribute("data-listener", "true");
  }

  if (resetDiscountsBtn && !resetDiscountsBtn.hasAttribute("data-listener")) {
    resetDiscountsBtn.addEventListener("click", resetAllDiscounts);
    resetDiscountsBtn.setAttribute("data-listener", "true");
  }
}

// Image upload toggle
document.querySelectorAll('input[name="imageType"]').forEach((radio) => {
  radio.addEventListener("change", function () {
    const urlInput = document.getElementById("itemImage");
    const uploadContainer = document.getElementById("imageUploadContainer");

    if (this.value === "url") {
      urlInput.style.display = "block";
      urlInput.required = true;
      uploadContainer.style.display = "none";
      document.getElementById("itemImageFile").required = false;
    } else {
      urlInput.style.display = "none";
      urlInput.required = false;
      uploadContainer.style.display = "block";
      document.getElementById("itemImageFile").required = true;
    }
  });
});

// Image preview for main image
document
  .getElementById("itemImageFile")
  .addEventListener("change", function (e) {
    const file = e.target.files[0];
    const preview = document.getElementById("imagePreview");

    if (file) {
      const reader = new FileReader();
      reader.onload = function (e) {
        preview.innerHTML = `<img src="${e.target.result}" alt="Preview" style="max-width: 100%; border-radius: 10px; margin-top: 10px;">`;
      };
      reader.readAsDataURL(file);
    }
  });

// Close modals
document.querySelectorAll(".close").forEach((closeBtn) => {
  closeBtn.addEventListener("click", function () {
    this.closest(".modal").style.display = "none";
  });
});

window.addEventListener("click", (e) => {
  if (e.target.classList.contains("modal")) {
    e.target.style.display = "none";
  }
});

// Render items with filters
function renderItems() {
  let items = DB.getCurrentItems();
  const search = searchInput.value.toLowerCase();
  const category = categoryFilter.value;
  const priceSort = priceFilter.value;

  // Apply filters
  if (search) {
    items = items.filter(
      (item) =>
        item.name.toLowerCase().includes(search) ||
        item.description.toLowerCase().includes(search)
    );
  }

  if (category) {
    items = items.filter((item) => item.category === category);
  }

  // Apply sorting
  if (priceSort === "low") {
    items.sort((a, b) => a.price - b.price);
  } else if (priceSort === "high") {
    items.sort((a, b) => b.price - a.price);
  }

  const icon =
    currentSession === "cars"
      ? "🚗"
      : currentSession === "housing"
      ? "🏠"
      : "💼";

  // Check for active discounts (cars only)
  const discountInfo = currentSession === "cars" ? DB.getDiscountInfo() : null;

  itemsGrid.innerHTML = items
    .map((item) => {
      const originalPrice = item.price;
      const discountedPrice = DB.getDiscountedPrice(
        originalPrice,
        currentSession
      );
      const hasDiscount = discountedPrice < originalPrice;

      return `
        <div class="car-card ${hasDiscount ? "has-discount" : ""}">
            ${
              hasDiscount
                ? '<div class="discount-badge">🎮 -' +
                  Math.round(
                    ((originalPrice - discountedPrice) / originalPrice) * 100
                  ) +
                  "%</div>"
                : ""
            }
            <img src="${item.image}" alt="${item.name}">
            <div class="car-card-content">
                <span class="category">${item.category.toUpperCase()}</span>
                <h3>${icon} ${item.name}</h3>
                <p class="description">${item.description}</p>
                <div class="price-container">
                    ${
                      hasDiscount
                        ? `<div class="original-price">$${originalPrice.toLocaleString()}</div>`
                        : ""
                    }
                    <div class="price ${
                      hasDiscount ? "discounted-price" : ""
                    }">$${discountedPrice.toLocaleString()}</div>
                </div>
                <div class="card-actions">
                    <button class="btn btn-view" onclick="viewMore(${
                      item.id
                    })">View More</button>
                    <button class="btn btn-primary" onclick="addToCart(${
                      item.id
                    })">Add to Cart</button>
                </div>
            </div>
        </div>
        `;
    })
    .join("");

  // Show discount banner if active
  showDiscountBanner(discountInfo);
}

function updateCartCount() {
  const cart = DB.getCart();
  document.getElementById("cartCount").textContent = cart.length;
}

function openCart() {
  let ingameName = localStorage.getItem("edm_ingame_name") || "";
  if (!ingameName) {
    ingameName = prompt(
      "Before you enter the cart session, what's your ingame name?"
    );
    if (ingameName && ingameName.trim().length > 0) {
      localStorage.setItem("edm_ingame_name", ingameName.trim());
    } else {
      ingameName = "UnknownPlayer";
      localStorage.setItem("edm_ingame_name", ingameName);
    }
  }

  const cartIngameEl = document.getElementById("cartIngameName");
  if (cartIngameEl) cartIngameEl.textContent = `In-game: ${ingameName}`;

  const cart = DB.getCart();
  const cartItems = document.getElementById("cartItems");

  if (cart.length === 0) {
    cartItems.innerHTML = "<p>Your cart is empty</p>";
  } else {
    cartItems.innerHTML = cart
      .map(
        (item) => `
            <div class="cart-item">
                <div>
                    <h4>${item.name}</h4>
                    <p>$${item.price.toLocaleString()}</p>
                </div>
                <button class="btn btn-secondary" onclick="removeFromCart(${
                  item.id
                })">Remove</button>
            </div>
        `
      )
      .join("");
  }

  cartModal.style.display = "block";
}

function removeFromCart(itemId) {
  DB.removeFromCart(itemId);
  updateCartCount();
  openCart();
  showDiscordIndicator();
  showNotification(
    "Item removed from cart! Notification sent to Discord 📢",
    "info"
  );
}

function clearCart() {
  if (confirm("Clear all items from cart?")) {
    DB.clearCart();
    updateCartCount();
    openCart();
  }
}

// Admin functions
function openAdmin() {
  adminModal.style.display = "block";
  if (isAdminLoggedIn) {
    document.getElementById("adminLogin").style.display = "none";
    document.getElementById("adminPanel").style.display = "block";
    updateAdminForm();
    renderAdminItems();
    attachResetButtonListeners();
  }
}

async function adminLogin() {
  const password = document.getElementById("adminPassword").value;

  try {
    const response = await fetch(`${DB.API_BASE_PATH}api_admin_login.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "admin", password: password }),
    });

    const data = await response.json();

    if (data.ok) {
      isAdminLoggedIn = true;
      document.getElementById("adminLogin").style.display = "none";
      document.getElementById("adminPanel").style.display = "block";
      updateAdminForm();
      renderAdminItems();
      attachResetButtonListeners();
    } else {
      alert(data.error || "Invalid credentials!");
    }
  } catch (error) {
    console.error("Admin login error:", error);
    alert("An error occurred during login. Please try again.");
  }
}

function addItem(e) {
  e.preventDefault();

  const form = e.target;
  const imageType = document.querySelector(
    'input[name="imageType"]:checked'
  ).value;
  let imageData;

  if (imageType === "url") {
    imageData = document.getElementById("itemImage").value;
    saveItem(imageData);
  } else {
    const fileInput = document.getElementById("itemImageFile");
    const file = fileInput.files[0];

    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        imageData = e.target.result;
        saveItem(imageData);
      };
      reader.readAsDataURL(file);
    }
  }

  function saveItem(imageUrl) {
    const item = {
      name: document.getElementById("itemName").value,
      image: imageUrl,
      gallery: [imageUrl],
      category: document.getElementById("itemCategory").value,
      price: parseInt(document.getElementById("itemPrice").value),
      description: document.getElementById("itemDescription").value,
    };

    // Add to appropriate database
    if (adminSession === "cars") {
      DB.addCar(item);
    } else if (adminSession === "housing") {
      DB.addHousing(item);
    } else if (adminSession === "business") {
      DB.addBusiness(item);
    }

    renderItems();
    renderAdminItems();
    form.reset();
    document.getElementById("imagePreview").innerHTML = "";
    document.getElementById("itemImage").style.display = "block";
    document.getElementById("imageUploadContainer").style.display = "none";
    document.querySelector(
      'input[name="imageType"][value="url"]'
    ).checked = true;

    const itemType =
      adminSession === "cars"
        ? "Car"
        : adminSession === "housing"
        ? "Property"
        : "Business";
    alert(`${itemType} added successfully!`);
  }
}

function renderAdminItems() {
  let items;
  if (adminSession === "cars") {
    items = DB.getCars();
  } else if (adminSession === "housing") {
    items = DB.getHousing();
  } else if (adminSession === "business") {
    items = DB.getBusiness();
  }

  const adminItemsList = document.getElementById("adminItemsList");

  adminItemsList.innerHTML = items
    .map(
      (item) => `
        <div class="admin-car-item">
            <div>
                <strong>${item.name}</strong> - ${
        item.category
      } - $${item.price.toLocaleString()}
            </div>
            <button class="btn btn-secondary" onclick="deleteItem(${
              item.id
            })">Delete</button>
        </div>
    `
    )
    .join("");
}

function deleteItem(itemId) {
  if (confirm("Delete this item?")) {
    if (adminSession === "cars") {
      DB.deleteCar(itemId);
    } else if (adminSession === "housing") {
      DB.deleteHousing(itemId);
    } else if (adminSession === "business") {
      DB.deleteBusiness(itemId);
    }
    renderItems();
    renderAdminItems();
  }
}

// View More function
function viewMore(itemId) {
  const item = DB.getCurrentItems().find((i) => i.id === itemId);
  if (!item) return;

  const viewModal = document.getElementById("viewMoreModal");
  const modalContent = document.getElementById("viewMoreContent");

  const images = item.gallery || [item.image];
  let currentImageIndex = 0;

  modalContent.innerHTML = `
    <h2>${item.name}</h2>
    <div class="gallery-container">
      <button class="gallery-nav prev" onclick="changeImage(-1)">❮</button>
      <img id="galleryImage" src="${images[currentImageIndex]}" alt="${
    item.name
  }">
      <button class="gallery-nav next" onclick="changeImage(1)">❯</button>
    </div>
    <div class="gallery-dots" id="galleryDots">
      ${images
        .map(
          (_, i) =>
            `<span class="dot ${
              i === 0 ? "active" : ""
            }" onclick="setImage(${i})"></span>`
        )
        .join("")}
    </div>
    <div class="view-details">
      <span class="category">${item.category.toUpperCase()}</span>
      <div class="price">$${item.price.toLocaleString()}</div>
      <p class="description">${item.description}</p>
      <button class="btn btn-primary" onclick="addToCart(${
        item.id
      }); document.getElementById('viewMoreModal').style.display='none';">Add to Cart</button>
    </div>
  `;

  viewModal.style.display = "block";
  window.currentGallery = { images, currentIndex: 0 };
}

function changeImage(direction) {
  const { images, currentIndex } = window.currentGallery;
  let newIndex = currentIndex + direction;

  if (newIndex < 0) newIndex = images.length - 1;
  if (newIndex >= images.length) newIndex = 0;

  window.currentGallery.currentIndex = newIndex;

  document.getElementById("galleryImage").src = images[newIndex];
  document.querySelectorAll(".dot").forEach((dot, i) => {
    dot.classList.toggle("active", i === newIndex);
  });
}

function setImage(index) {
  window.currentGallery.currentIndex = index;
  document.getElementById("galleryImage").src =
    window.currentGallery.images[index];
  document.querySelectorAll(".dot").forEach((dot, i) => {
    dot.classList.toggle("active", i === index);
  });
}

// Back to Top Button
const backToTopButton = document.getElementById("backToTop");

window.addEventListener("scroll", () => {
  if (window.pageYOffset > 300) {
    backToTopButton.classList.add("show");
  } else {
    backToTopButton.classList.remove("show");
  }
});

backToTopButton.addEventListener("click", () => {
  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
});

// Add loading state for images
document.addEventListener("DOMContentLoaded", () => {
  const images = document.querySelectorAll("img");
  images.forEach((img) => {
    img.addEventListener("load", function () {
      this.classList.add("loaded");
    });
  });
});

// Enhanced cart notification
function addToCart(itemId) {
  if (DB.addToCart(itemId)) {
    updateCartCount();
    showDiscordIndicator();
    const itemType =
      currentSession === "cars"
        ? "Car"
        : currentSession === "housing"
        ? "Property"
        : "Business";
    showNotification(
      `${itemType} added to cart! Notification sent to Discord 🎉`,
      "success"
    );
  } else {
    showNotification("Item already in cart!", "info");
  }
}

// Show Discord notification indicator
function showDiscordIndicator() {
  const indicator = document.getElementById("discordIndicator");
  if (indicator) {
    indicator.classList.add("active");
    setTimeout(() => {
      indicator.classList.remove("active");
    }, 2000);
  }
}

// Send entire cart to Discord
async function sendCartToDiscord(cart) {
  console.log("📤 Sending cart to Discord...", cart);

  const ingameName = localStorage.getItem("edm_ingame_name") || "UnknownPlayer";

  // Calculate total price
  const totalPrice = cart.reduce((sum, item) => sum + (item.price || 0), 0);

  // Build cart items list - limit to 1024 characters for Discord field limit
  const itemsList = cart
    .map(
      (item, index) =>
        `${index + 1}. **${item.name || "Unknown"}** - ${(
          item.category || "unknown"
        ).toUpperCase()} - ${(item.price || 0).toLocaleString()}`
    )
    .join("\n");

  // Discord field value limit is 1024 characters
  const truncatedItemsList =
    itemsList.length > 1024 ? itemsList.substring(0, 1020) + "..." : itemsList;

  const embed = {
    embeds: [
      {
        title: "🛒 Shopping Cart Summary",
        description: `**In-game Name:** ${ingameName}\n**Total Items:** ${cart.length}`,
        color: 0x00f0ff,
        fields: [
          {
            name: "Cart Items",
            value: truncatedItemsList || "No items",
            inline: false,
          },
          {
            name: "Total Price",
            value: `${totalPrice.toLocaleString()}`,
            inline: true,
          },
          {
            name: "Time",
            value: new Date().toLocaleString(),
            inline: true,
          },
        ],
        footer: {
          text: "Balen City Roleplay - EDM Session",
        },
        timestamp: new Date().toISOString(),
      },
    ],
  };

  console.log("📨 Discord payload:", embed);

  const response = await fetch(DB.DISCORD_WEBHOOK, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(embed),
  });

  console.log("📬 Discord response status:", response.status);

  if (!response.ok) {
    const errorText = await response.text();
    console.error("Discord API error:", errorText);
    throw new Error(`Discord API error: ${response.statusText}`);
  }

  console.log("✅ Cart sent to Discord successfully!");
  return true;
}

// Notification system
function showNotification(message, type = "info") {
  const notification = document.createElement("div");
  notification.className = `notification ${type}`;
  notification.textContent = message;

  notification.style.cssText = `
    position: fixed;
    top: 100px;
    right: 20px;
    padding: 15px 25px;
    background: linear-gradient(135deg, var(--accent-color), var(--accent-glow));
    color: #000;
    border-radius: 50px;
    font-weight: 700;
    z-index: 10000;
    animation: slideIn 0.3s ease;
    box-shadow: 0 10px 40px rgba(0, 240, 255, 0.5);
  `;

  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.animation = "slideOut 0.3s ease";
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// Show discount banner
function showDiscountBanner(discountInfo) {
  let banner = document.getElementById("discountBanner");

  if (!banner) {
    banner = document.createElement("div");
    banner.id = "discountBanner";
    banner.className = "discount-banner";
    document.body.appendChild(banner);
  }

  if (discountInfo && currentSession === "cars") {
    banner.innerHTML = `
      <div class="discount-content">
        <span class="discount-icon">🎮</span>
        <div class="discount-text">
          <strong>${discountInfo.total}% OFF</strong> on all cars!
          <div class="discount-games">${discountInfo.games.join(", ")}</div>
        </div>
        <span class="discount-timer">⏰ 24h</span>
      </div>
    `;
    banner.style.display = "block";
  } else {
    banner.style.display = "none";
  }
}

// Add animation keyframes for notifications
const style = document.createElement("style");
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(400px);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  
  @keyframes slideOut {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(400px);
      opacity: 0;
    }
  }

  .discount-banner {
    position: fixed;
    top: 80px;
    left: 50%;
    transform: translateX(-50%);
    background: linear-gradient(135deg, #00f0ff, #ff00ff);
    padding: 15px 30px;
    border-radius: 50px;
    z-index: 999;
    box-shadow: 0 10px 40px rgba(0, 240, 255, 0.5);
    animation: pulse 2s ease-in-out infinite;
  }

  .discount-content {
    display: flex;
    align-items: center;
    gap: 15px;
    color: #000;
    font-weight: 700;
  }

  .discount-icon {
    font-size: 2rem;
  }

  .discount-text strong {
    font-size: 1.3rem;
  }

  .discount-games {
    font-size: 0.8rem;
    opacity: 0.8;
  }

  .discount-timer {
    font-size: 1.1rem;
  }

  @keyframes pulse {
    0%, 100% {
      transform: translateX(-50%) scale(1);
    }
    50% {
      transform: translateX(-50%) scale(1.05);
    }
  }

  .discount-badge {
    position: absolute;
    top: 10px;
    right: 10px;
    background: linear-gradient(135deg, #ff6b6b, #ff0064);
    color: white;
    padding: 5px 15px;
    border-radius: 20px;
    font-weight: 700;
    font-size: 0.9rem;
    z-index: 10;
    box-shadow: 0 5px 15px rgba(255, 0, 100, 0.4);
  }

  .has-discount {
    border-color: #00f0ff !important;
    box-shadow: 0 5px 30px rgba(0, 240, 255, 0.3) !important;
  }

  .price-container {
    display: flex;
    flex-direction: column;
    gap: 5px;
  }

  .original-price {
    text-decoration: line-through;
    color: #888;
    font-size: 0.9rem;
  }

  .discounted-price {
    color: #00ff88 !important;
    font-weight: 800;
  }
`;
document.head.appendChild(style);

// Admin Reset Functions
function resetMinigamesLock() {
  if (
    confirm(
      "Are you sure you want to reset the minigames lock? This will allow all games to be played again."
    )
  ) {
    // Remove the correct minigame lock key
    localStorage.removeItem("minigame_global_lock");
    showNotification(
      "✅ Minigames lock has been reset! All games are now unlocked.",
      "success"
    );
    console.log("Admin: Minigames lock reset");
  }
}

function resetAllDiscounts() {
  if (
    confirm(
      "Are you sure you want to reset all discounts? This will remove all active game completion discounts."
    )
  ) {
    // Clear the discount data from database
    localStorage.removeItem("edm_game_discounts");

    // Re-render items to remove discount display
    renderItems();

    // Hide discount banner
    const banner = document.getElementById("discountBanner");
    if (banner) {
      banner.style.display = "none";
    }

    showNotification("✅ All discounts have been reset!", "success");
    console.log("Admin: All discounts reset");
  }
}
