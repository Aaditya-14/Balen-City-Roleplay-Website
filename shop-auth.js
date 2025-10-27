// shop-auth.js - Integration between PHP session and JavaScript shop

// Override localStorage to use user-specific keys
const originalSetItem = localStorage.setItem.bind(localStorage);
const originalGetItem = localStorage.getItem.bind(localStorage);
const originalRemoveItem = localStorage.removeItem.bind(localStorage);

function getUserKey(key) {
  if (window.USER_DATA && window.USER_DATA.user_id) {
    return `user_${window.USER_DATA.user_id}_${key}`;
  }
  return key;
}

// Override localStorage methods to be user-specific
localStorage.setItem = function (key, value) {
  return originalSetItem(getUserKey(key), value);
};

localStorage.getItem = function (key) {
  return originalGetItem(getUserKey(key));
};

localStorage.removeItem = function (key) {
  return originalRemoveItem(getUserKey(key));
};

// Load user's discount from PHP backend
async function loadUserDiscount() {
  try {
    const response = await fetch("api_get_user_discounts.php");
    const data = await response.json();

    if (data.discount && !data.discount.used) {
      // Store discount in localStorage for the discount system
      const discountData = {
        total: data.discount.discount_percent,
        games: data.completed_games,
      };
      originalSetItem(
        getUserKey("edm_game_discounts"),
        JSON.stringify(discountData)
      );
    } else {
      originalRemoveItem(getUserKey("edm_game_discounts"));
    }

    // Re-render items to show discount
    if (typeof renderItems === "function") {
      renderItems();
    }
  } catch (error) {
    console.error("Error loading user discount:", error);
  }
}

// Load discount on page load
if (window.USER_DATA) {
  loadUserDiscount();

  // Set ingame name from PHP session
  originalSetItem(getUserKey("edm_ingame_name"), window.USER_DATA.username);
}

// Admin functions for user management
if (window.USER_DATA && window.USER_DATA.is_admin) {
  window.loadUserList = async function () {
    try {
      const response = await fetch("api_admin_get_users.php");
      const data = await response.json();

      const userList = document.getElementById("userList");
      if (!userList) return;

      userList.innerHTML = `
                <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
                    <thead>
                        <tr style="background: rgba(0, 240, 255, 0.1); text-align: left;">
                            <th style="padding: 10px;">Username</th>
                            <th style="padding: 10px;">Email</th>
                            <th style="padding: 10px;">Games</th>
                            <th style="padding: 10px;">Discount</th>
                            <th style="padding: 10px;">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${data.users
                          .map(
                            (user) => `
                            <tr style="border-bottom: 1px solid rgba(255,255,255,0.1);">
                                <td style="padding: 10px;">${user.username}</td>
                                <td style="padding: 10px;">${user.email}</td>
                                <td style="padding: 10px;">${
                                  user.completed_games || 0
                                }</td>
                                <td style="padding: 10px;">${
                                  user.active_discount || 0
                                }%</td>
                                <td style="padding: 10px;">
                                    <button onclick="resetUserData(${
                                      user.id
                                    }, 'minigames')" class="btn btn-secondary" style="margin: 2px;">Reset Games</button>
                                    <button onclick="resetUserData(${
                                      user.id
                                    }, 'discounts')" class="btn btn-secondary" style="margin: 2px;">Reset Discount</button>
                                    <button onclick="resetUserData(${
                                      user.id
                                    }, 'all')" class="btn btn-warning" style="margin: 2px;">Reset All</button>
                                </td>
                            </tr>
                        `
                          )
                          .join("")}
                    </tbody>
                </table>
            `;
    } catch (error) {
      console.error("Error loading users:", error);
    }
  };

  window.resetUserData = async function (userId, resetType) {
    const confirmMsg =
      resetType === "all"
        ? "Reset ALL data (minigames + discounts) for this user?"
        : `Reset ${resetType} for this user?`;

    if (!confirm(confirmMsg)) return;

    try {
      const response = await fetch("api_admin_reset_user.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: userId, reset_type: resetType }),
      });

      const data = await response.json();

      if (data.ok) {
        showNotification(`✅ User data reset successfully!`, "success");
        loadUserList();
      } else {
        showNotification(`❌ Error: ${data.error}`, "error");
      }
    } catch (error) {
      console.error("Error resetting user data:", error);
      showNotification(`❌ Error resetting user data`, "error");
    }
  };

  // Load user list when admin panel opens
  const originalOpenAdmin = window.openAdmin;
  window.openAdmin = function () {
    if (originalOpenAdmin) originalOpenAdmin();
    setTimeout(loadUserList, 100);
  };
}

// Override the discount functions to work with PHP backend
const originalGetDiscountInfo = DB.getDiscountInfo;
DB.getDiscountInfo = function () {
  const discountData = originalGetItem(getUserKey("edm_game_discounts"));
  if (discountData) {
    try {
      return JSON.parse(discountData);
    } catch (e) {
      return null;
    }
  }
  return null;
};

const originalGetDiscountedPrice = DB.getDiscountedPrice;
DB.getDiscountedPrice = function (price, session) {
  // IMPORTANT: Discounts ONLY apply to CARS in EDM session
  // NOT to housing or business
  if (session !== "cars") {
    console.log(`Discount not applied: session is "${session}", not "cars"`);
    return price;
  }

  const discountInfo = DB.getDiscountInfo();
  if (discountInfo && discountInfo.total > 0) {
    const discountedPrice = Math.round(price * (1 - discountInfo.total / 100));
    console.log(
      `Discount applied: ${discountInfo.total}% off. Original: ${price}, Discounted: ${discountedPrice}`
    );
    return discountedPrice;
  }
  return price;
};

console.log(
  "✅ Shop authentication loaded for user:",
  window.USER_DATA?.username
);
