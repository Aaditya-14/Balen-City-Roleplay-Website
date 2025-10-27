// cart-discount.js - Automatic discount application in cart

// Development mode flag
const DEBUG_MODE = window.DEBUG_MODE || false;

// Override the openCart function to include discount calculation
const originalOpenCart = window.openCart;

window.openCart = async function () {
  const cartModal = document.getElementById("cartModal");

  // Get in-game name
  let ingameName = localStorage.getItem("edm_ingame_name");
  if (!ingameName) {
    if (window.USER_DATA && window.USER_DATA.username) {
      ingameName = window.USER_DATA.username;
      localStorage.setItem("edm_ingame_name", ingameName);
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
    cartModal.style.display = "block";
    return;
  }

  // Check if user has active discount (for cars only)
  const hasCarItems = cart.some(
    (item) => item.category_type === "cars" || !item.category_type
  );

  if (hasCarItems && window.USER_DATA && window.USER_DATA.user_id) {
    // Fetch discount from server
    try {
      const response = await fetch("api_get_user_discounts.php");
      const data = await response.json();

      if (data.has_active_discount && data.discount) {
        updateCartWithDiscount(
          cart,
          data.discount.discount_percent || 0,
          data.discount
        );
      } else {
        updateCartWithDiscount(cart, 0, null);
      }
    } catch (error) {
      if (DEBUG_MODE) console.error("Error fetching discount:", error);
      updateCartWithDiscount(cart, 0, null);
    }
  } else {
    updateCartWithDiscount(cart, 0, null);
  }

  cartModal.style.display = "block";

  // Attach Discord button handler
  attachDiscordButtonHandler();
};

// Discord button handler for sending cart to Discord
function attachDiscordButtonHandler() {
  const discordBtn = document.getElementById("discordBtn");

  if (!discordBtn) {
    if (DEBUG_MODE) console.error("❌ Discord button not found!");
    return;
  }

  // Remove old listener if exists
  const newDiscordBtn = discordBtn.cloneNode(true);
  discordBtn.parentNode.replaceChild(newDiscordBtn, discordBtn);

  // Add new listener
  newDiscordBtn.addEventListener("click", async () => {
    if (DEBUG_MODE) console.log("🔵 Discord button clicked!");
    const cart = DB.getCart();
    if (DEBUG_MODE) console.log("🛒 Current cart:", cart);

    if (cart.length === 0) {
      showNotification("Your cart is empty! Add items first.", "info");
      return;
    }

    // Show loading indicator
    if (typeof showDiscordIndicator === "function") {
      showDiscordIndicator();
    }
    newDiscordBtn.disabled = true;
    newDiscordBtn.textContent = "Sending...";

    try {
      // Send cart notification to Discord
      await sendCartToDiscord(cart);
      if (typeof showNotification === "function") {
        showNotification("Cart sent to Discord successfully! 🎉", "success");
      }

      // Open Discord after sending
      setTimeout(() => {
        window.open("https://discord.gg/balencity", "_blank");
      }, 500);
    } catch (error) {
      if (DEBUG_MODE) console.error("❌ Error sending cart to Discord:", error);
      if (typeof showNotification === "function") {
        showNotification(
          "Failed to send cart to Discord. Please try again.",
          "error"
        );
      }
    } finally {
      newDiscordBtn.disabled = false;
      newDiscordBtn.textContent = "Go to Discord for More Info";
    }
  });
}

// Send entire cart to Discord with discount information
// Make this globally accessible so database.js can call it
window.sendCartToDiscord = async function sendCartToDiscord(cart) {
  if (DEBUG_MODE) console.log("📤 Sending cart to Discord...", cart);

  const ingameName = localStorage.getItem("edm_ingame_name") || "UnknownPlayer";

  // Get discount information
  let discountInfo = null;
  let discountPercent = 0;
  let completedGames = [];

  // Try to get discount from server (PHP backend)
  if (window.USER_DATA && window.USER_DATA.user_id) {
    try {
      const response = await fetch("api_get_user_discounts.php");
      const data = await response.json();

      if (data.has_active_discount && data.discount) {
        discountPercent = data.discount.discount_percent || 0;
        discountInfo = data.discount;

        // Get completed games list
        if (data.discount.completed_games) {
          completedGames = data.discount.completed_games
            .split(",")
            .map((g) => g.trim());
        }
      }
    } catch (error) {
      if (DEBUG_MODE) console.log("Could not fetch discount from server, checking localStorage...");
    }
  }

  // Fallback to localStorage discount info
  if (!discountInfo) {
    const localDiscount = localStorage.getItem("edm_game_discounts");
    if (localDiscount) {
      try {
        const parsed = JSON.parse(localDiscount);
        discountPercent = parsed.total || 0;
        completedGames = parsed.games || [];
      } catch (e) {
        if (DEBUG_MODE) console.error("Error parsing local discount:", e);
      }
    }
  }

  // Game display name mapping
  const gameDisplayNames = {
    "guess the word": "guess the word",
    "maths iq": "maths iq",
    "print Fingerprint": "print Fingerprint",
    "seen unseen": "seen unseen",
    "wordfalls": "wordfalls"
  };

  // Calculate prices
  let subtotal = 0;
  let discountAmount = 0;
  let finalTotal = 0;
  let hasCarItems = false; // Track if cart has any car items

  // Build detailed cart items list with prices
  const itemsList = cart
    .map((item, index) => {
      const itemPrice = item.price || 0;
      subtotal += itemPrice;

      // Apply discount only to cars
      const isCarItem = item.category_type === "cars" || !item.category_type;
      
      if (isCarItem) {
        hasCarItems = true; // Mark that we have car items
      }
      
      const itemDiscount =
        isCarItem && discountPercent > 0
          ? (itemPrice * discountPercent) / 100
          : 0;
      const itemFinalPrice = itemPrice - itemDiscount;

      if (itemDiscount > 0) {
        discountAmount += itemDiscount;
      }

      finalTotal += itemFinalPrice;

      // Format item with discount info if applicable
      if (itemDiscount > 0) {
        return `${index + 1}. **${item.name || "Unknown"}** - ${(
          item.category || "unknown"
        ).toUpperCase()}\n   ~~$${itemPrice.toLocaleString()}~~ → **$${Math.round(
          itemFinalPrice
        ).toLocaleString()}** (-${discountPercent}% 🎮)`;
      } else {
        return `${index + 1}. **${item.name || "Unknown"}** - ${(
          item.category || "unknown"
        ).toUpperCase()}\n   **$${itemPrice.toLocaleString()}**`;
      }
    })
    .join("\n\n");

  // Discord field value limit is 1024 characters
  const truncatedItemsList =
    itemsList.length > 1024 ? itemsList.substring(0, 1020) + "..." : itemsList;

  // Build fields array
  const fields = [];

  // Cart Items
  fields.push({
    name: "📦 Cart Items:",
    value: truncatedItemsList || "No items",
    inline: false,
  });

  // Add minigames completed ONLY if there are car items and active discount
  if (hasCarItems && discountPercent > 0 && completedGames.length > 0) {
    const formattedGames = completedGames.map((game) => {
      const displayName = gameDisplayNames[game] || game;
      return `✓ ${displayName}`;
    }).join("\n");
    
    fields.push({
      name: "🎮 Minigames Completed:",
      value: formattedGames || "None",
      inline: false,
    });
  }

  // Add discount information ONLY if there are car items and active discount
  if (hasCarItems && discountPercent > 0) {
    fields.push({
      name: "💰 Discount Applied:",
      value: `${discountPercent}% OFF on cars`,
      inline: false,
    });
  }

  // Add pricing breakdown
  fields.push({
    name: "💵 Subtotal:",
    value: `$${Math.round(subtotal).toLocaleString()}`,
    inline: true,
  });

  if (discountAmount > 0) {
    fields.push({
      name: "🎁 Discount Savings:",
      value: `-$${Math.round(discountAmount).toLocaleString()}`,
      inline: true,
    });
  }

  fields.push({
    name: "💳 Final Total:",
    value: `**$${Math.round(finalTotal).toLocaleString()}**`,
    inline: true,
  });

  fields.push({
    name: "⏰ Time:",
    value: new Date().toLocaleString(),
    inline: false,
  });

  const embed = {
    embeds: [
      {
        title: "🛒 Shopping Cart Summary",
        description: `**In-game Name:** ${ingameName}\n**Total Items:** ${cart.length}${
          hasCarItems && discountPercent > 0
            ? `\n**Active Discount:** ${discountPercent}% 🎮`
            : ""
        }`,
        color: hasCarItems && discountPercent > 0 ? 0x00ff88 : 0x00f0ff, // Green when discount active on cars, cyan otherwise
        fields: fields,
        footer: {
          text: "Balen City Roleplay - EDM Session",
        },
        timestamp: new Date().toISOString(),
      },
    ],
  };

  if (DEBUG_MODE) console.log("📨 Discord payload:", embed);

  // Send via secure server-side API instead of directly to Discord
  const response = await fetch(`${DB.API_BASE_PATH}api_send_cart_discord.php`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(embed),
  });

  if (DEBUG_MODE) console.log("📬 Discord response status:", response.status);

  if (!response.ok) {
    const errorText = await response.text();
    if (DEBUG_MODE) console.error("Discord API error:", errorText);
    throw new Error(`Discord API error: ${response.statusText}`);
  }

  if (DEBUG_MODE) console.log("✅ Cart sent to Discord successfully!");
  return true;
}

function updateCartWithDiscount(cart, discountPercent, discountData) {
  const cartItems = document.getElementById("cartItems");
  let subtotal = 0;
  let discountAmount = 0;

  const itemsHtml = cart
    .map((item) => {
      const itemPrice = item.price;
      subtotal += itemPrice;

      // Apply discount only to cars
      const isCarItem = item.category_type === "cars" || !item.category_type;
      const itemDiscount =
        isCarItem && discountPercent > 0
          ? (itemPrice * discountPercent) / 100
          : 0;
      const finalPrice = itemPrice - itemDiscount;

      if (itemDiscount > 0) {
        discountAmount += itemDiscount;
      }

      return `
      <div class="cart-item">
        <div>
          <h4>${item.name}</h4>
          <p style="color: #888; font-size: 12px;">${
            item.category_type || "cars"
          }</p>
          ${
            itemDiscount > 0
              ? `
            <p style="text-decoration: line-through; color: #888;">$${itemPrice.toLocaleString()}</p>
            <p style="color: #00ff88; font-weight: 700;">$${Math.round(
              finalPrice
            ).toLocaleString()} <span style="font-size: 12px;">(${discountPercent}% OFF)</span></p>
          `
              : `
            <p>$${itemPrice.toLocaleString()}</p>
          `
          }
        </div>
        <button class="btn btn-secondary" onclick="removeFromCart(${
          item.id
        })">Remove</button>
      </div>
    `;
    })
    .join("");

  const total = subtotal - discountAmount;

  const summaryHtml = `
    <div style="border-top: 2px solid rgba(0, 240, 255, 0.3); margin-top: 20px; padding-top: 15px;">
      <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
        <span>Subtotal:</span>
        <span>$${subtotal.toLocaleString()}</span>
      </div>
      ${
        discountAmount > 0
          ? `
        <div style="display: flex; justify-content: space-between; margin-bottom: 10px; color: #00ff88;">
          <span>🎮 Minigame Discount (${discountPercent}%):</span>
          <span>-$${Math.round(discountAmount).toLocaleString()}</span>
        </div>
        ${
          discountData && discountData.expires_at
            ? `
          <div style="font-size: 12px; color: #888; margin-bottom: 10px; text-align: right;">
            ⏰ Expires: ${new Date(discountData.expires_at).toLocaleString()}
          </div>
        `
            : ""
        }
      `
          : ""
      }
      <div style="display: flex; justify-content: space-between; font-size: 20px; font-weight: 700; color: #00f0ff; margin-top: 15px;">
        <span>Total:</span>
        <span>$${Math.round(total).toLocaleString()}</span>
      </div>
    </div>
  `;

  cartItems.innerHTML = itemsHtml + summaryHtml;
}
