// Simple localStorage-based database
const DB = {
  CARS_KEY: "edm_cars",
  HOUSING_KEY: "edm_housing",
  BUSINESS_KEY: "edm_business",
  CART_KEY: "edm_cart",
  DISCOUNT_KEY: "edm_game_discounts",
  API_BASE_PATH: "/login page/", // The path to your project from the web root (htdocs)
  // WEBHOOK URL REMOVED - Now handled server-side via API for security
  CURRENT_SESSION: "cars",

  // Game discount percentages (cars only)
  GAME_DISCOUNTS: {
    "guess the word": 4, // Crypto Decode - 4%
    "maths iq": 2, // Math IQ - 2%
    "print Fingerprint": 6, // Fingerprint - 6%
    "seen unseen": 4, // Seen Unseen - 4%
    wordfalls: 7, // Wordfalls - 7%
  },

  // Send notification to Discord via secure API
  async sendDiscordNotification(car, action = "added") {
    try {
      // Try to read the in-game name saved in localStorage (client-side)
      let ingameName = "UnknownPlayer";
      try {
        // localStorage is available in browser context; in non-browser this will fail silently
        ingameName = localStorage.getItem("edm_ingame_name") || ingameName;
      } catch (e) {
        // ignore (e.g., when running in contexts without localStorage)
      }

      const embed = {
        embeds: [
          {
            title: `🚗 Vehicle ${
              action === "added" ? "Added to" : "Removed from"
            } Cart`,
            color: action === "added" ? 0x00f0ff : 0xff0064,
            fields: [
              {
                name: "In-game Name",
                value: ingameName,
                inline: true,
              },
              {
                name: "Car Name",
                value: car.name,
                inline: true,
              },
              {
                name: "Category",
                value: car.category.toUpperCase(),
                inline: true,
              },
              {
                name: "Price",
                value: `$${car.price.toLocaleString()}`,
                inline: true,
              },
              {
                name: "Description",
                value: car.description,
                inline: false,
              },
              {
                name: "Time",
                value: new Date().toLocaleString(),
                inline: false,
              },
            ],
            thumbnail: {
              url: car.image,
            },
            footer: {
              text: "Balen City Roleplay - EDM Session",
            },
            timestamp: new Date().toISOString(),
          },
        ],
      };

      // Send via secure server-side API instead of exposing webhook URL
      const response = await fetch(`${this.API_BASE_PATH}api_send_cart_discord.php`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(embed),
      });

      if (!response.ok) {
        if (DEBUG_MODE) console.error("Failed to send Discord notification:", response.statusText);
        return false;
      }
      if (DEBUG_MODE) console.log("✅ Discord notification sent successfully!");
      return true;
    } catch (error) {
      if (DEBUG_MODE) console.error("Error sending Discord notification:", error);
      return false;
    }
  },

  // Initialize with sample data
  init() {
    if (!localStorage.getItem(this.CARS_KEY)) {
      const sampleCars = [
        // Sports Cars (20)
        {
          id: 1,
          name: "Turismo R",
          image:
            "https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=400&h=300&fit=crop",
          category: "sports",
          price: 500000,
          description:
            "High-performance sports car with incredible speed and handling.",
        },
        {
          id: 2,
          name: "Zentorno",
          image:
            "https://images.unsplash.com/photo-1583121274602-3e2820c69888?w=400&h=300&fit=crop",
          category: "sports",
          price: 725000,
          description:
            "Exotic supercar with aggressive styling and top-tier performance.",
        },
        {
          id: 3,
          name: "Entity XF",
          image:
            "https://images.unsplash.com/photo-1542362567-b07e54358753?w=400&h=300&fit=crop",
          category: "sports",
          price: 795000,
          description:
            "Ultimate racing machine with cutting-edge aerodynamics.",
        },
        {
          id: 4,
          name: "Adder",
          image:
            "https://images.unsplash.com/photo-1525609004556-c46c7d6cf023?w=400&h=300&fit=crop",
          category: "sports",
          price: 1000000,
          description: "Legendary hypercar with unmatched top speed.",
        },
        {
          id: 5,
          name: "Infernus",
          image:
            "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=400&h=300&fit=crop",
          category: "sports",
          price: 440000,
          description: "Classic sports car with modern performance upgrades.",
        },
        {
          id: 6,
          name: "Banshee 900R",
          image:
            "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=400&h=300&fit=crop",
          category: "sports",
          price: 565000,
          description: "American muscle meets European engineering.",
        },
        {
          id: 7,
          name: "Osiris",
          image:
            "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?w=400&h=300&fit=crop",
          category: "sports",
          price: 1950000,
          description: "Hybrid hypercar with revolutionary technology.",
        },
        {
          id: 8,
          name: "T20",
          image:
            "https://images.unsplash.com/photo-1514316454349-750a7fd3da3a?w=400&h=300&fit=crop",
          category: "sports",
          price: 2200000,
          description: "Track-focused supercar with race-winning pedigree.",
        },
        {
          id: 9,
          name: "Reaper",
          image:
            "https://images.unsplash.com/photo-1526726538690-5cbf956ae2fd?w=400&h=300&fit=crop",
          category: "sports",
          price: 1595000,
          description: "Aggressive design with brutal acceleration.",
        },
        {
          id: 10,
          name: "Tempesta",
          image:
            "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=400&h=300&fit=crop",
          category: "sports",
          price: 1329000,
          description: "Italian masterpiece with stunning performance.",
        },
        {
          id: 11,
          name: "Vagner",
          image:
            "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=400&h=300&fit=crop",
          category: "sports",
          price: 1535000,
          description: "Aerodynamic excellence with track dominance.",
        },
        {
          id: 12,
          name: "XA-21",
          image:
            "https://images.unsplash.com/photo-1617531653332-bd46c24f2068?w=400&h=300&fit=crop",
          category: "sports",
          price: 2375000,
          description: "British engineering at its finest.",
        },
        {
          id: 13,
          name: "Cyclone",
          image:
            "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=400&h=300&fit=crop",
          category: "sports",
          price: 1890000,
          description: "Electric hypercar with instant torque.",
        },
        {
          id: 14,
          name: "Visione",
          image:
            "https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=400&h=300&fit=crop",
          category: "sports",
          price: 2250000,
          description: "Futuristic design with blistering speed.",
        },
        {
          id: 15,
          name: "Tezeract",
          image:
            "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=400&h=300&fit=crop",
          category: "sports",
          price: 2825000,
          description: "All-electric supercar with zero emissions.",
        },
        {
          id: 16,
          name: "Deveste Eight",
          image:
            "https://images.unsplash.com/photo-1621135802920-133df287f89c?w=400&h=300&fit=crop",
          category: "sports",
          price: 1795000,
          description: "Record-breaking top speed machine.",
        },
        {
          id: 17,
          name: "Emerus",
          image:
            "https://images.unsplash.com/photo-1612825173281-9a193378527e?w=400&h=300&fit=crop",
          category: "sports",
          price: 2750000,
          description: "Track weapon with road legality.",
        },
        {
          id: 18,
          name: "Krieger",
          image:
            "https://images.unsplash.com/photo-1614162692292-7ac56d7f1f3e?w=400&h=300&fit=crop",
          category: "sports",
          price: 2875000,
          description: "German precision engineering.",
        },
        {
          id: 19,
          name: "S80RR",
          image:
            "https://images.unsplash.com/photo-1609521263047-f8f205293f24?w=400&h=300&fit=crop",
          category: "sports",
          price: 2575000,
          description: "Lightweight track monster.",
        },
        {
          id: 20,
          name: "Thrax",
          image:
            "https://images.unsplash.com/photo-1610768764270-790fbec18178?w=400&h=300&fit=crop",
          category: "sports",
          price: 2325000,
          description: "Italian exotic with raw power.",
        },

        // Luxury Cars (15)
        {
          id: 21,
          name: "Cognoscenti",
          image:
            "https://images.unsplash.com/photo-1563720360172-67b8f3dce741?w=400&h=300&fit=crop",
          category: "luxury",
          price: 254000,
          description: "Luxury sedan perfect for VIP transport.",
        },
        {
          id: 22,
          name: "Schafter V12",
          image:
            "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=400&h=300&fit=crop",
          category: "luxury",
          price: 140000,
          description: "Executive sedan with V12 power.",
        },
        {
          id: 23,
          name: "Windsor",
          image:
            "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=400&h=300&fit=crop",
          category: "luxury",
          price: 845000,
          description: "British luxury with timeless elegance.",
        },
        {
          id: 24,
          name: "Superdiamond",
          image:
            "https://images.unsplash.com/photo-1550355291-bbee04a92027?w=400&h=300&fit=crop",
          category: "luxury",
          price: 250000,
          description: "Classic luxury sedan with modern comfort.",
        },
        {
          id: 25,
          name: "Stafford",
          image:
            "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=400&h=300&fit=crop",
          category: "luxury",
          price: 220000,
          description: "Presidential limousine with armored protection.",
        },
        {
          id: 26,
          name: "Revolter",
          image:
            "https://images.unsplash.com/photo-1617531653520-bd466c5d2e49?w=400&h=300&fit=crop",
          category: "luxury",
          price: 1610000,
          description: "Luxury sports sedan with aggressive styling.",
        },
        {
          id: 27,
          name: "Paragon R",
          image:
            "https://images.unsplash.com/photo-1617531653332-bd46c24f2068?w=400&h=300&fit=crop",
          category: "luxury",
          price: 905000,
          description: "Armored luxury coupe for the elite.",
        },
        {
          id: 28,
          name: "Tailgater S",
          image:
            "https://images.unsplash.com/photo-1606220838315-056192d5e927?w=400&h=300&fit=crop",
          category: "luxury",
          price: 1495000,
          description: "Sport luxury sedan with refined performance.",
        },
        {
          id: 29,
          name: "Deity",
          image:
            "https://images.unsplash.com/photo-1621135802920-133df287f89c?w=400&h=300&fit=crop",
          category: "luxury",
          price: 1845000,
          description: "Modern luxury with cutting-edge technology.",
        },
        {
          id: 30,
          name: "Jubilee",
          image:
            "https://images.unsplash.com/photo-1612825173281-9a193378527e?w=400&h=300&fit=crop",
          category: "luxury",
          price: 1650000,
          description: "Executive sedan with royal treatment.",
        },
        {
          id: 31,
          name: "Cinquemila",
          image:
            "https://images.unsplash.com/photo-1614162692292-7ac56d7f1f3e?w=400&h=300&fit=crop",
          category: "luxury",
          price: 1740000,
          description: "Italian luxury with sophisticated design.",
        },
        {
          id: 32,
          name: "Astron",
          image:
            "https://images.unsplash.com/photo-1609521263047-f8f205293f24?w=400&h=300&fit=crop",
          category: "luxury",
          price: 1580000,
          description: "Custom luxury sedan with premium features.",
        },
        {
          id: 33,
          name: "Greenwood",
          image:
            "https://images.unsplash.com/photo-1610768764270-790fbec18178?w=400&h=300&fit=crop",
          category: "luxury",
          price: 1465000,
          description: "Classic American luxury reimagined.",
        },
        {
          id: 34,
          name: "Eudora",
          image:
            "https://images.unsplash.com/photo-1617531653332-bd46c24f2068?w=400&h=300&fit=crop",
          category: "luxury",
          price: 1385000,
          description: "Vintage luxury with modern amenities.",
        },
        {
          id: 35,
          name: "Bravado Buffalo STX",
          image:
            "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=400&h=300&fit=crop",
          category: "luxury",
          price: 2150000,
          description: "Muscle luxury with aggressive performance.",
        },

        // SUVs (15)
        {
          id: 36,
          name: "Baller",
          image:
            "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=400&h=300&fit=crop",
          category: "suv",
          price: 90000,
          description: "Premium SUV with spacious interior.",
        },
        {
          id: 37,
          name: "Huntley S",
          image:
            "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=400&h=300&fit=crop",
          category: "suv",
          price: 195000,
          description: "Luxury SUV with off-road capability.",
        },
        {
          id: 38,
          name: "XLS",
          image:
            "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=400&h=300&fit=crop",
          category: "suv",
          price: 253000,
          description: "Armored luxury SUV for VIP protection.",
        },
        {
          id: 39,
          name: "Contender",
          image:
            "https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=400&h=300&fit=crop",
          category: "suv",
          price: 250000,
          description: "Rugged SUV with military-grade durability.",
        },
        {
          id: 40,
          name: "Dubsta 6x6",
          image:
            "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=400&h=300&fit=crop",
          category: "suv",
          price: 249000,
          description: "Six-wheel drive monster for extreme terrain.",
        },
        {
          id: 41,
          name: "Patriot Mil-Spec",
          image:
            "https://images.unsplash.com/photo-1617531653332-bd46c24f2068?w=400&h=300&fit=crop",
          category: "suv",
          price: 1220000,
          description: "Military-grade SUV with tactical features.",
        },
        {
          id: 42,
          name: "Rebla GTS",
          image:
            "https://images.unsplash.com/photo-1621135802920-133df287f89c?w=400&h=300&fit=crop",
          category: "suv",
          price: 1175000,
          description: "Performance SUV with sport handling.",
        },
        {
          id: 43,
          name: "Toros",
          image:
            "https://images.unsplash.com/photo-1612825173281-9a193378527e?w=400&h=300&fit=crop",
          category: "suv",
          price: 498000,
          description: "Luxury SUV with Italian flair.",
        },
        {
          id: 44,
          name: "Novak",
          image:
            "https://images.unsplash.com/photo-1614162692292-7ac56d7f1f3e?w=400&h=300&fit=crop",
          category: "suv",
          price: 608000,
          description: "Modern SUV with advanced technology.",
        },
        {
          id: 45,
          name: "Granger 3600LX",
          image:
            "https://images.unsplash.com/photo-1609521263047-f8f205293f24?w=400&h=300&fit=crop",
          category: "suv",
          price: 1380000,
          description: "Full-size luxury SUV with premium comfort.",
        },
        {
          id: 46,
          name: "Squaddie",
          image:
            "https://images.unsplash.com/photo-1610768764270-790fbec18178?w=400&h=300&fit=crop",
          category: "suv",
          price: 1130000,
          description: "Military surplus SUV with civilian upgrades.",
        },
        {
          id: 47,
          name: "Terminus",
          image:
            "https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=400&h=300&fit=crop",
          category: "suv",
          price: 1850000,
          description: "Ultra-luxury SUV with executive features.",
        },
        {
          id: 48,
          name: "Baller ST",
          image:
            "https://images.unsplash.com/photo-1606220838315-056192d5e927?w=400&h=300&fit=crop",
          category: "suv",
          price: 2295000,
          description: "Sport-tuned luxury SUV with performance focus.",
        },
        {
          id: 49,
          name: "Cavalcade XL",
          image:
            "https://images.unsplash.com/photo-1617531653520-bd466c5d2e49?w=400&h=300&fit=crop",
          category: "suv",
          price: 60000,
          description: "Family SUV with spacious seating.",
        },
        {
          id: 50,
          name: "Serrano",
          image:
            "https://images.unsplash.com/photo-1550355291-bbee04a92027?w=400&h=300&fit=crop",
          category: "suv",
          price: 60000,
          description: "Compact luxury SUV with agile handling.",
        },

        // Classic Cars (10)
        {
          id: 51,
          name: "Monroe",
          image:
            "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=400&h=300&fit=crop",
          category: "classic",
          price: 490000,
          description: "Classic vintage car with timeless design.",
        },
        {
          id: 52,
          name: "Stinger GT",
          image:
            "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=400&h=300&fit=crop",
          category: "classic",
          price: 850000,
          description: "Classic sports car from the golden era.",
        },
        {
          id: 53,
          name: "Casco",
          image:
            "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=400&h=300&fit=crop",
          category: "classic",
          price: 680000,
          description: "Vintage coupe with elegant styling.",
        },
        {
          id: 54,
          name: "Pigalle",
          image:
            "https://images.unsplash.com/photo-1563720360172-67b8f3dce741?w=400&h=300&fit=crop",
          category: "classic",
          price: 400000,
          description: "French classic with sophisticated charm.",
        },
        {
          id: 55,
          name: "Z-Type",
          image:
            "https://images.unsplash.com/photo-1550355291-bbee04a92027?w=400&h=300&fit=crop",
          category: "classic",
          price: 950000,
          description: "Pre-war luxury roadster with collector value.",
        },
        {
          id: 56,
          name: "Roosevelt Valor",
          image:
            "https://images.unsplash.com/photo-1617531653520-bd466c5d2e49?w=400&h=300&fit=crop",
          category: "classic",
          price: 1000000,
          description: "Prohibition-era luxury with modern power.",
        },
        {
          id: 57,
          name: "Torero",
          image:
            "https://images.unsplash.com/photo-1606220838315-056192d5e927?w=400&h=300&fit=crop",
          category: "classic",
          price: 998000,
          description: "Classic Italian supercar icon.",
        },
        {
          id: 58,
          name: "Infernus Classic",
          image:
            "https://images.unsplash.com/photo-1621135802920-133df287f89c?w=400&h=300&fit=crop",
          category: "classic",
          price: 915000,
          description: "80s supercar legend reborn.",
        },
        {
          id: 59,
          name: "Turismo Classic",
          image:
            "https://images.unsplash.com/photo-1612825173281-9a193378527e?w=400&h=300&fit=crop",
          category: "classic",
          price: 705000,
          description: "Classic Italian wedge design.",
        },
        {
          id: 60,
          name: "Deluxo",
          image:
            "https://images.unsplash.com/photo-1614162692292-7ac56d7f1f3e?w=400&h=300&fit=crop",
          category: "classic",
          price: 4721500,
          description: "Iconic 80s sports car with futuristic features.",
        },
      ];
      this.saveCars(sampleCars);
    }

    // Initialize Housing
    if (!localStorage.getItem(this.HOUSING_KEY)) {
      const sampleHousing = [
        {
          id: 1001,
          name: "Luxury Penthouse",
          image:
            "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=400&h=300&fit=crop",
          category: "apartment",
          price: 2500000,
          description:
            "Modern penthouse with stunning city views and premium amenities.",
        },
        {
          id: 1002,
          name: "Beach Villa",
          image:
            "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=400&h=300&fit=crop",
          category: "villa",
          price: 5000000,
          description:
            "Oceanfront villa with private beach access and infinity pool.",
        },
        {
          id: 1003,
          name: "Downtown Loft",
          image:
            "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=400&h=300&fit=crop",
          category: "apartment",
          price: 1200000,
          description: "Industrial-style loft in the heart of the city.",
        },
        {
          id: 1004,
          name: "Mountain Cabin",
          image:
            "https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=400&h=300&fit=crop",
          category: "house",
          price: 800000,
          description: "Cozy cabin retreat with mountain views and fireplace.",
        },
        {
          id: 1005,
          name: "Modern Mansion",
          image:
            "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=400&h=300&fit=crop",
          category: "mansion",
          price: 8500000,
          description: "Sprawling estate with pool, gym, and home theater.",
        },
        {
          id: 1006,
          name: "Suburban House",
          image:
            "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=400&h=300&fit=crop",
          category: "house",
          price: 650000,
          description: "Family-friendly home with backyard and garage.",
        },
        {
          id: 1007,
          name: "City Apartment",
          image:
            "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400&h=300&fit=crop",
          category: "apartment",
          price: 450000,
          description: "Compact apartment perfect for city living.",
        },
        {
          id: 1008,
          name: "Lakeside Estate",
          image:
            "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=400&h=300&fit=crop",
          category: "mansion",
          price: 6200000,
          description: "Luxury estate with private dock and lake access.",
        },
        {
          id: 1009,
          name: "Desert Villa",
          image:
            "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=400&h=300&fit=crop",
          category: "villa",
          price: 3800000,
          description: "Contemporary villa with desert landscape views.",
        },
        {
          id: 1010,
          name: "Hillside Retreat",
          image:
            "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=400&h=300&fit=crop",
          category: "house",
          price: 1500000,
          description: "Peaceful hillside home with panoramic views.",
        },
      ];
      this.saveHousing(sampleHousing);
    }

    // Initialize Business
    if (!localStorage.getItem(this.BUSINESS_KEY)) {
      const sampleBusiness = [
        {
          id: 2001,
          name: "Downtown Restaurant",
          image:
            "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=300&fit=crop",
          category: "restaurant",
          price: 1500000,
          description:
            "Prime location restaurant with full kitchen and seating for 80.",
        },
        {
          id: 2002,
          name: "Auto Repair Shop",
          image:
            "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=400&h=300&fit=crop",
          category: "automotive",
          price: 950000,
          description: "Fully equipped garage with 6 service bays.",
        },
        {
          id: 2003,
          name: "Nightclub",
          image:
            "https://images.unsplash.com/photo-1566417713940-fe7c737a9ef2?w=400&h=300&fit=crop",
          category: "entertainment",
          price: 3500000,
          description: "Premium nightclub with VIP areas and dance floor.",
        },
        {
          id: 2004,
          name: "Convenience Store",
          image:
            "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=400&h=300&fit=crop",
          category: "retail",
          price: 450000,
          description: "24/7 convenience store in busy neighborhood.",
        },
        {
          id: 2005,
          name: "Luxury Car Dealership",
          image:
            "https://images.unsplash.com/photo-1562911791-c7a97b729ec5?w=400&h=300&fit=crop",
          category: "automotive",
          price: 5000000,
          description: "High-end dealership with showroom and service center.",
        },
        {
          id: 2006,
          name: "Gym & Fitness Center",
          image:
            "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400&h=300&fit=crop",
          category: "fitness",
          price: 1200000,
          description: "Modern gym with equipment and training areas.",
        },
        {
          id: 2007,
          name: "Coffee Shop",
          image:
            "https://images.unsplash.com/photo-1511920170033-f8396924c348?w=400&h=300&fit=crop",
          category: "restaurant",
          price: 350000,
          description: "Cozy coffee shop with outdoor seating.",
        },
        {
          id: 2008,
          name: "Warehouse",
          image:
            "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=400&h=300&fit=crop",
          category: "storage",
          price: 2800000,
          description: "Large warehouse facility for storage and distribution.",
        },
        {
          id: 2009,
          name: "Bar & Lounge",
          image:
            "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=400&h=300&fit=crop",
          category: "entertainment",
          price: 850000,
          description: "Upscale bar with lounge area and full liquor license.",
        },
        {
          id: 2010,
          name: "Shopping Mall Store",
          image:
            "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=300&fit=crop",
          category: "retail",
          price: 750000,
          description: "Retail space in high-traffic shopping mall.",
        },
      ];
      this.saveBusiness(sampleBusiness);
    }
  },

  getCars() {
    return JSON.parse(localStorage.getItem(this.CARS_KEY) || "[]");
  },

  saveCars(cars) {
    localStorage.setItem(this.CARS_KEY, JSON.stringify(cars));
  },

  addCar(car) {
    const cars = this.getCars();
    car.id = Date.now();
    cars.push(car);
    this.saveCars(cars);
    return car;
  },

  deleteCar(id) {
    const cars = this.getCars().filter((car) => car.id !== id);
    this.saveCars(cars);
  },

  getCart() {
    return JSON.parse(localStorage.getItem(this.CART_KEY) || "[]");
  },

  saveCart(cart) {
    localStorage.setItem(this.CART_KEY, JSON.stringify(cart));
  },

  removeFromCart(carId) {
    const cars = this.getCars();
    const car = cars.find((c) => c.id === carId);
    const cart = this.getCart().filter((c) => c.id !== carId);
    this.saveCart(cart);
    // Send Discord notification for removal
    if (car) {
      try {
        let ingame = localStorage.getItem("edm_ingame_name") || "";
        if (!ingame) {
          ingame = prompt("What's your ingame name?") || "UnknownPlayer";
          ingame = ingame.trim() || "UnknownPlayer";
          localStorage.setItem("edm_ingame_name", ingame);
        }
      } catch (e) {
        // ignore
      }
      this.sendDiscordNotification(car, "removed");
    }
  },

  clearCart() {
    this.saveCart([]);
  },

  // ============================================
  // DISCOUNT SYSTEM FOR MINI GAMES
  // ============================================

  getDiscounts() {
    const discounts = localStorage.getItem(this.DISCOUNT_KEY);
    return discounts ? JSON.parse(discounts) : {};
  },

  saveDiscounts(discounts) {
    localStorage.setItem(this.DISCOUNT_KEY, JSON.stringify(discounts));
  },

  // Mark a game as completed and grant discount
  completeGame(gameName) {
    const discounts = this.getDiscounts();
    const discountPercent = this.GAME_DISCOUNTS[gameName];

    if (discountPercent) {
      discounts[gameName] = {
        percent: discountPercent,
        timestamp: Date.now(),
      };
      this.saveDiscounts(discounts);
      return discountPercent;
    }
    return 0;
  },

  // Get total active discount for cars (from server)
  async getTotalCarDiscountFromServer() {
    try {
      const response = await fetch(
        `${this.API_BASE_PATH}api_get_user_discounts.php`
      );
      const data = await response.json();

      if (data.has_active_discount && data.discount) {
        return {
          total: data.discount.discount_percent || 0,
          code: data.discount.code,
          expires_at: data.discount.expires_at,
          games: data.completed_games || [],
        };
      }
    } catch (error) {
      if (DEBUG_MODE) console.error("Error fetching discount:", error);
    }
    return { total: 0, games: [] };
  },

  // Get total active discount for cars (legacy localStorage fallback)
  getTotalCarDiscount() {
    const discounts = this.getDiscounts();
    const now = Date.now();
    const DISCOUNT_DURATION = 24 * 60 * 60 * 1000; // 24 hours
    let totalDiscount = 0;
    const activeGames = [];

    Object.keys(discounts).forEach((gameName) => {
      const discount = discounts[gameName];
      const timePassed = now - discount.timestamp;

      if (timePassed < DISCOUNT_DURATION) {
        totalDiscount += discount.percent;
        activeGames.push({
          name: gameName,
          percent: discount.percent,
        });
      } else {
        // Discount expired, remove it
        delete discounts[gameName];
      }
    });

    // Save cleaned up discounts
    this.saveDiscounts(discounts);

    return {
      total: Math.min(totalDiscount, 25), // Cap at 25% max discount
      games: activeGames,
    };
  },

  // Apply discount to car price
  getDiscountedPrice(originalPrice, itemType = "cars") {
    if (itemType !== "cars") {
      return originalPrice; // Discounts only apply to cars
    }

    const discount = this.getTotalCarDiscount();
    if (discount.total > 0) {
      const discountAmount = (originalPrice * discount.total) / 100;
      return Math.round(originalPrice - discountAmount);
    }
    return originalPrice;
  },

  // Check if any discounts are active
  hasActiveDiscounts() {
    const discount = this.getTotalCarDiscount();
    return discount.total > 0;
  },

  // Get discount info for display
  getDiscountInfo() {
    const discount = this.getTotalCarDiscount();
    if (discount.total > 0) {
      const gameNames = discount.games.map((g) => {
        const displayNames = {
          "guess the word": "Crypto Decode",
          "maths iq": "Math IQ",
          "print Fingerprint": "Fingerprint",
          "seen unseen": "Seen Unseen",
          wordfalls: "Wordfalls",
        };
        return `${displayNames[g.name]} (${g.percent}%)`;
      });
      return {
        total: discount.total,
        games: gameNames,
        message: `🎮 Active Discounts: ${discount.total}% OFF on all cars!`,
      };
    }
    return null;
  },

  // Housing methods
  getHousing() {
    return JSON.parse(localStorage.getItem(this.HOUSING_KEY) || "[]");
  },

  saveHousing(housing) {
    localStorage.setItem(this.HOUSING_KEY, JSON.stringify(housing));
  },

  addHousing(house) {
    const housing = this.getHousing();
    house.id = Date.now();
    housing.push(house);
    this.saveHousing(housing);
    return house;
  },

  deleteHousing(id) {
    const housing = this.getHousing().filter((house) => house.id !== id);
    this.saveHousing(housing);
  },

  // Business methods
  getBusiness() {
    return JSON.parse(localStorage.getItem(this.BUSINESS_KEY) || "[]");
  },

  saveBusiness(business) {
    localStorage.setItem(this.BUSINESS_KEY, JSON.stringify(business));
  },

  addBusiness(biz) {
    const business = this.getBusiness();
    biz.id = Date.now();
    business.push(biz);
    this.saveBusiness(business);
    return biz;
  },

  deleteBusiness(id) {
    const business = this.getBusiness().filter((biz) => biz.id !== id);
    this.saveBusiness(business);
  },

  // Get current session items
  getCurrentItems() {
    switch (this.CURRENT_SESSION) {
      case "cars":
        return this.getCars();
      case "housing":
        return this.getHousing();
      case "business":
        return this.getBusiness();
      default:
        return this.getCars();
    }
  },

  // Add to cart (works for all types)
  addToCart(itemId) {
    const cart = this.getCart();
    const items = this.getCurrentItems();
    const item = items.find((i) => i.id === itemId);
    if (item && !cart.find((c) => c.id === itemId)) {
      cart.push(item);
      this.saveCart(cart);
      // Ensure we have an in-game name saved
      try {
        let ingame = localStorage.getItem("edm_ingame_name") || "";
        if (!ingame) {
          ingame = prompt("What's your ingame name?") || "UnknownPlayer";
          ingame = ingame.trim() || "UnknownPlayer";
          localStorage.setItem("edm_ingame_name", ingame);
        }
      } catch (e) {
        // ignore
      }

      // Send FULL CART SUMMARY to Discord (not just single item)
      // This provides complete details: all items, discounts, totals, minigames completed
      try {
        if (typeof window !== "undefined" && typeof window.sendCartToDiscord === "function") {
          // Use the enhanced cart summary sender from cart-discount.js
          window.sendCartToDiscord(cart).catch(err => {
            if (DEBUG_MODE) console.error("Error sending cart summary to Discord:", err);
            // Fallback to single-item notification
            this.sendDiscordNotification(item, "added");
          });
        } else {
          // Fallback: send a per-item notification (legacy behavior)
          this.sendDiscordNotification(item, "added");
        }
      } catch (e) {
        // ensure errors here don't break cart add
        if (DEBUG_MODE) console.error("Error while attempting to send cart notification:", e);
      }
      return true;
    }
    return false;
  },
};

// Initialize database
DB.init();
