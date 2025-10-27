// shop-items-loader.js - Load items from database
(function () {
  console.log("🔄 Initializing database item loader...");

  // Store original methods
  const originalGetCars = DB.getCars;
  const originalGetHousing = DB.getHousing;
  const originalGetBusiness = DB.getBusiness;

  // Cache for loaded items
  let carsCache = [];
  let housingCache = [];
  let businessCache = [];

  // Load items from database
  async function loadItemsFromDB(type) {
    try {
      const response = await fetch(`api_get_shop_items.php?type=${type}`);
      const data = await response.json();

      if (data.items) {
        console.log(`✅ Loaded ${data.items.length} ${type} from database`);
        return data.items;
      }
    } catch (error) {
      console.error(`Error loading ${type}:`, error);
    }
    return [];
  }

  // Load all items on page load
  async function preloadItems() {
    console.log("⏳ Preloading items from database...");

    const [cars, housing, business] = await Promise.all([
      loadItemsFromDB("cars"),
      loadItemsFromDB("housing"),
      loadItemsFromDB("business"),
    ]);

    carsCache = cars;
    housingCache = housing;
    businessCache = business;

    console.log("✅ All items preloaded!");

    // Trigger re-render if renderItems exists
    if (typeof renderItems === "function") {
      renderItems();
    }
  }

  // Override getCars
  DB.getCars = function () {
    return carsCache.length > 0 ? carsCache : originalGetCars.call(this);
  };

  // Override getHousing
  DB.getHousing = function () {
    return housingCache.length > 0
      ? housingCache
      : originalGetHousing.call(this);
  };

  // Override getBusiness
  DB.getBusiness = function () {
    return businessCache.length > 0
      ? businessCache
      : originalGetBusiness.call(this);
  };

  // Reload items
  window.reloadShopItems = async function () {
    carsCache = [];
    housingCache = [];
    businessCache = [];
    await preloadItems();
  };

  // Preload on page load
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", preloadItems);
  } else {
    preloadItems();
  }

  console.log("✅ Database item loader initialized");
})();
