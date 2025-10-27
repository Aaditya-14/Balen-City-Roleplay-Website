// minigames-effects.js - Cool animations and effects for minigames page

// Loading screen animation
window.addEventListener("load", () => {
  document.body.style.opacity = "0";
  setTimeout(() => {
    document.body.style.transition = "opacity 0.5s ease";
    document.body.style.opacity = "1";
  }, 100);
});

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute("href"));
    if (target) {
      const offsetTop = target.offsetTop - 80;
      window.scrollTo({
        top: offsetTop,
        behavior: "smooth",
      });
    }
  });
});

// Animated counter for discount percentage
const animateCounter = (element) => {
  const target = parseInt(
    element.getAttribute("data-target") || element.textContent
  );
  const duration = 2000;
  const increment = target / (duration / 16);
  let current = 0;

  const updateCounter = () => {
    current += increment;
    if (current < target) {
      element.textContent = Math.floor(current);
      requestAnimationFrame(updateCounter);
    } else {
      element.textContent = target;
    }
  };

  updateCounter();
};

// Intersection Observer for animations
const observerOptions = {
  threshold: 0.3,
  rootMargin: "0px 0px -50px 0px",
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      // Animate discount value
      if (entry.target.classList.contains("discount-value")) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }

      // Add animation classes
      entry.target.style.opacity = "1";
      entry.target.style.transform = "translateY(0)";
    }
  });
}, observerOptions);

// Add fade-in animation to game cards
const animateGameCards = () => {
  const cards = document.querySelectorAll(".game-card");
  cards.forEach((card, index) => {
    card.style.opacity = "0";
    card.style.transform = "translateY(30px)";
    card.style.transition = `opacity 0.6s ease ${
      index * 0.1
    }s, transform 0.6s ease ${index * 0.1}s`;
    observer.observe(card);
  });
};

// Animate discount status box
const animateDiscountBox = () => {
  const discountBox = document.querySelector(".discount-status");
  if (discountBox) {
    discountBox.style.opacity = "0";
    discountBox.style.transform = "scale(0.9)";
    discountBox.style.transition = "opacity 0.6s ease, transform 0.6s ease";
    observer.observe(discountBox);
  }
};

// Animate discount value
const animateDiscountValue = () => {
  const discountValue = document.querySelector(".discount-value");
  if (discountValue) {
    observer.observe(discountValue);
  }
};

// Add hover effects to game cards
const addHoverEffects = () => {
  document.querySelectorAll(".game-card").forEach((card) => {
    card.addEventListener("mouseenter", function () {
      if (!this.classList.contains("completed")) {
        this.style.transform = "translateY(-10px) scale(1.02)";
        this.style.boxShadow = "0 15px 40px rgba(0, 240, 255, 0.4)";
      }
    });

    card.addEventListener("mouseleave", function () {
      this.style.transform = "translateY(0) scale(1)";
      this.style.boxShadow = "";
    });
  });
};

// Add pulse animation to play buttons
const addButtonAnimations = () => {
  document.querySelectorAll(".game-btn:not([disabled])").forEach((button) => {
    button.addEventListener("mouseenter", function () {
      this.style.transform = "scale(1.05)";
      this.style.boxShadow = "0 5px 20px rgba(0, 240, 255, 0.5)";
    });

    button.addEventListener("mouseleave", function () {
      this.style.transform = "scale(1)";
      this.style.boxShadow = "";
    });
  });
};

// Parallax effect for header
window.addEventListener("scroll", () => {
  const scrolled = window.pageYOffset;
  const header = document.querySelector(".minigames-header");
  if (header) {
    header.style.transform = `translateY(${scrolled * 0.3}px)`;
    header.style.opacity = 1 - scrolled / 500;
  }
});

// Add floating animation to game icons
const addFloatingAnimation = () => {
  const style = document.createElement("style");
  style.textContent = `
        @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-10px); }
        }
        
        .game-icon {
            animation: float 3s ease-in-out infinite;
        }
        
        .game-card:nth-child(1) .game-icon { animation-delay: 0s; }
        .game-card:nth-child(2) .game-icon { animation-delay: 0.2s; }
        .game-card:nth-child(3) .game-icon { animation-delay: 0.4s; }
        .game-card:nth-child(4) .game-icon { animation-delay: 0.6s; }
        .game-card:nth-child(5) .game-icon { animation-delay: 0.8s; }
        
        @keyframes pulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.05); }
        }
        
        .completed-badge {
            animation: pulse 2s ease-in-out infinite;
        }
        
        @keyframes glow {
            0%, 100% { box-shadow: 0 0 20px rgba(0, 240, 255, 0.5); }
            50% { box-shadow: 0 0 30px rgba(0, 240, 255, 0.8); }
        }
        
        .discount-status {
            animation: glow 2s ease-in-out infinite;
        }
        
        @keyframes shake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-5px); }
            75% { transform: translateX(5px); }
        }
        
        .game-card.completed {
            animation: none;
        }
        
        @keyframes rainbow {
            0% { filter: hue-rotate(0deg); }
            100% { filter: hue-rotate(360deg); }
        }
    `;
  document.head.appendChild(style);
};

// Add particle effect on hover
const addParticleEffect = (element) => {
  element.addEventListener("mouseenter", function (e) {
    const rect = this.getBoundingClientRect();
    const particle = document.createElement("div");
    particle.style.cssText = `
            position: absolute;
            width: 5px;
            height: 5px;
            background: #00f0ff;
            border-radius: 50%;
            pointer-events: none;
            animation: particle-float 1s ease-out forwards;
        `;

    const style = document.createElement("style");
    style.textContent = `
            @keyframes particle-float {
                to {
                    transform: translateY(-50px);
                    opacity: 0;
                }
            }
        `;
    document.head.appendChild(style);

    for (let i = 0; i < 5; i++) {
      const p = particle.cloneNode();
      p.style.left = `${Math.random() * rect.width}px`;
      p.style.top = `${rect.height}px`;
      this.appendChild(p);
      setTimeout(() => p.remove(), 1000);
    }
  });
};

// Lock timer countdown
const updateLockTimer = () => {
  const lockMessage = document.querySelector(".discount-status p");
  if (lockMessage && lockMessage.textContent.includes("Time remaining:")) {
    setInterval(() => {
      // Timer update logic would go here
      // This is just a placeholder for the effect
    }, 1000);
  }
};

// Easter egg: Konami code
let konamiCode = [];
const konamiSequence = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
];

document.addEventListener("keydown", (e) => {
  konamiCode.push(e.key);
  konamiCode.splice(
    -konamiSequence.length - 1,
    konamiCode.length - konamiSequence.length
  );

  if (konamiCode.join("").includes(konamiSequence.join(""))) {
    // Unlock all games temporarily (visual effect only)
    document.querySelectorAll(".game-card").forEach((card) => {
      card.style.animation = "rainbow 2s infinite";
    });

    setTimeout(() => {
      document.querySelectorAll(".game-card").forEach((card) => {
        card.style.animation = "";
      });
    }, 5000);

    console.log("🎮 Konami Code Activated! 🎮");
  }
});

// Initialize all effects
document.addEventListener("DOMContentLoaded", () => {
  animateGameCards();
  animateDiscountBox();
  animateDiscountValue();
  addHoverEffects();
  addButtonAnimations();
  addFloatingAnimation();
  updateLockTimer();

  // Add particle effects to game cards
  document.querySelectorAll(".game-card").forEach((card) => {
    addParticleEffect(card);
  });

  console.log(
    "%c🎮 Welcome to Mini Games! 🎮",
    "color: #00f0ff; font-size: 24px; font-weight: bold;"
  );
  console.log(
    "%cComplete games to earn discounts!",
    "color: #ff00ff; font-size: 16px;"
  );
});

// Add confetti effect when game is completed
window.celebrateGameCompletion = function () {
  const colors = ["#00f0ff", "#ff00ff", "#00ff88", "#ff0064"];
  const confettiCount = 50;

  for (let i = 0; i < confettiCount; i++) {
    const confetti = document.createElement("div");
    confetti.style.cssText = `
            position: fixed;
            width: 10px;
            height: 10px;
            background: ${colors[Math.floor(Math.random() * colors.length)]};
            left: ${Math.random() * 100}vw;
            top: -10px;
            opacity: 1;
            pointer-events: none;
            z-index: 9999;
        `;

    document.body.appendChild(confetti);

    const duration = 2000 + Math.random() * 1000;
    const rotation = Math.random() * 360;

    confetti.animate(
      [
        { transform: "translateY(0) rotate(0deg)", opacity: 1 },
        {
          transform: `translateY(${
            window.innerHeight + 10
          }px) rotate(${rotation}deg)`,
          opacity: 0,
        },
      ],
      {
        duration: duration,
        easing: "cubic-bezier(0.25, 0.46, 0.45, 0.94)",
      }
    );

    setTimeout(() => confetti.remove(), duration);
  }
};

// Add screen shake effect
window.shakeScreen = function () {
  document.body.style.animation = "shake 0.5s";
  setTimeout(() => {
    document.body.style.animation = "";
  }, 500);
};

console.log("✅ Minigames effects loaded!");
