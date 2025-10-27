// fix-shop.js - Fix shop issues
(function () {
  console.log("🔧 Applying shop fixes...");

  // Fix 1: Ensure close buttons work
  function fixCloseButtons() {
    document.querySelectorAll(".close").forEach((closeBtn) => {
      closeBtn.onclick = function () {
        const modal = this.closest(".modal");
        if (modal) {
          modal.style.display = "none";
        }
      };
    });
    console.log("✅ Close buttons fixed");
  }

  // Fix 2: Ensure modals close when clicking outside
  function fixModalBackdrop() {
    window.onclick = function (event) {
      if (event.target.classList.contains("modal")) {
        event.target.style.display = "none";
      }
    };
    console.log("✅ Modal backdrop click fixed");
  }

  // Fix 3: Ensure filters work after items load
  function fixFilters() {
    // Wait for items to load
    setTimeout(() => {
      if (typeof renderItems === "function") {
        // Re-attach filter listeners
        const searchInput = document.getElementById("searchInput");
        const categoryFilter = document.getElementById("categoryFilter");
        const priceFilter = document.getElementById("priceFilter");

        if (searchInput) {
          searchInput.addEventListener("input", renderItems);
        }
        if (categoryFilter) {
          categoryFilter.addEventListener("change", renderItems);
        }
        if (priceFilter) {
          priceFilter.addEventListener("change", renderItems);
        }

        console.log("✅ Filters fixed");
      }
    }, 1000);
  }

  // Apply fixes when DOM is ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      fixCloseButtons();
      fixModalBackdrop();
      fixFilters();
    });
  } else {
    fixCloseButtons();
    fixModalBackdrop();
    fixFilters();
  }

  console.log("✅ Shop fixes applied");
})();
