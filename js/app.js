/**
 * SOBA Companion Portal - Core Application Logic
 */

document.addEventListener('DOMContentLoaded', () => {
  // Global Actions
  initNavigation();
  initToast();

  // Page Specific Actions (detecting by elements on page)
  if (document.querySelector('.ritual-card-trigger')) {
    initRitualCard();
  }
  
  if (document.querySelector('.sri-lanka-map')) {
    initSourcingMap();
  }

  if (document.querySelector('.ingredients-grid')) {
    initIngredientCatalog();
  }

  if (document.querySelector('.delivery-calendar-card')) {
    initSubscriptionDashboard();
  }

  if (document.querySelector('.notifications-layout')) {
    initNotificationsCenter();
  }

  if (document.querySelector('.account-layout')) {
    initAccountSettings();
  }
});

/* 
=========================================
  GLOBAL NAVIGATION & SCRIPTS
=========================================
*/
function initNavigation() {
  const hamburger = document.querySelector('.hamburger');
  const navMenu = document.querySelector('.nav-menu');
  const header = document.querySelector('header');

  // Mobile Menu Toggler
  if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
      navMenu.classList.toggle('open');
      hamburger.classList.toggle('active');
      
      // Animate hamburger bars
      const spans = hamburger.querySelectorAll('span');
      if (hamburger.classList.contains('active')) {
        spans[0].style.transform = 'rotate(45deg) translate(6px, 6px)';
        spans[1].style.opacity = '0';
        spans[2].style.transform = 'rotate(-45deg) translate(6px, -6px)';
      } else {
        spans[0].style.transform = 'none';
        spans[1].style.opacity = '1';
        spans[2].style.transform = 'none';
      }
    });
  }

  // Scroll Header Effect
  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // Highlight Active Link
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  const navLinks = document.querySelectorAll('.nav-link');
  
  navLinks.forEach(link => {
    const linkPath = link.getAttribute('href');
    if (linkPath === currentPath) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  // Synchronize Notifications Badge
  updateNotificationBadge();
}

// Global Notification Count state
let unreadNotificationsCount = 4;

function updateNotificationBadge() {
  const badges = document.querySelectorAll('.badge-count');
  badges.forEach(badge => {
    if (unreadNotificationsCount > 0) {
      badge.textContent = unreadNotificationsCount;
      badge.style.display = 'flex';
    } else {
      badge.style.display = 'none';
    }
  });
}

/* 
=========================================
  TOAST NOTIFICATIONS
=========================================
*/
function initToast() {
  // Create toast container if not exists
  if (!document.getElementById('toast-container')) {
    const toast = document.createElement('div');
    toast.id = 'toast-container';
    toast.className = 'toast-notification';
    toast.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
        <polyline points="22 4 12 14.01 9 11.01"></polyline>
      </svg>
      <span id="toast-message">Action Completed Successfully</span>
    `;
    document.body.appendChild(toast);
  }
}

function showToast(message, type = 'success') {
  const toast = document.getElementById('toast-container');
  const toastText = document.getElementById('toast-message');
  
  if (toast && toastText) {
    toastText.textContent = message;
    
    // Set icons based on type
    if (type === 'info') {
      toast.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="16" x2="12" y2="12"></line>
          <line x1="12" y1="8" x2="12.01" y2="8"></line>
        </svg>
        <span id="toast-message">${message}</span>
      `;
    } else {
      toast.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
          <polyline points="22 4 12 14.01 9 11.01"></polyline>
        </svg>
        <span id="toast-message">${message}</span>
      `;
    }

    toast.classList.add('show');
    
    setTimeout(() => {
      toast.classList.remove('show');
    }, 3500);
  }
}

/* 
=========================================
  DASHBOARD - RITUAL CARD FLIP
=========================================
*/
function initRitualCard() {
  const triggers = document.querySelectorAll('.ritual-card-trigger');
  
  if (triggers.length > 0) {
    // Create popup markup dynamically if not exists
    let popupOverlay = document.getElementById('ritual-card-popup');
    if (!popupOverlay) {
      popupOverlay = document.createElement('div');
      popupOverlay.id = 'ritual-card-popup';
      popupOverlay.className = 'card-popup-overlay';
      popupOverlay.innerHTML = `
        <button class="popup-close-btn" aria-label="Close card">&times;</button>
        <div class="popup-image-container">
          <img id="popup-target-img" src="" alt="Ritual Card Enlarged">
        </div>
        <p class="popup-hint">Click outside or press Close to return</p>
      `;
      document.body.appendChild(popupOverlay);
    }

    const popupImg = popupOverlay.querySelector('#popup-target-img');
    const closeBtn = popupOverlay.querySelector('.popup-close-btn');

    // Open popup with the respective image
    triggers.forEach(trigger => {
      trigger.addEventListener('click', () => {
        const imgSrc = trigger.getAttribute('data-popup-img');
        if (imgSrc && popupImg) {
          popupImg.src = imgSrc;
          popupImg.alt = trigger.querySelector('img') ? trigger.querySelector('img').alt : "Ritual Card";
          popupOverlay.classList.add('active');
          document.body.style.overflow = 'hidden';
        }
      });
    });

    // Close popup
    function closePopup() {
      popupOverlay.classList.remove('active');
      document.body.style.overflow = 'auto';
    }

    closeBtn.addEventListener('click', closePopup);
    popupOverlay.addEventListener('click', closePopup);

    // Escape key listener
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && popupOverlay.classList.contains('active')) {
        closePopup();
      }
    });
  }
}

/* 
=========================================
  NUTRITION PASSPORT - INTERACTIVE MAP
=========================================
*/
const SOURCING_DATA = {
  kurunegala: {
    title: "Kurunegala Sourcing Region",
    ingredient: "Gotukola (Centella asiatica)",
    cooperative: "Wayamba Herb Cultivation Alliance",
    altitude: "120m above sea level",
    description: "Nestled in the Coconut triangle, our Gotukola is wild-grown in moisture-rich, shaded forest patches. Hand-harvested by local farming communities at dawn to preserve active asiaticosides, then sun-dried and milled under cold temperatures.",
    purity: "99.4% Active compound extract, 100% Organically Certified"
  },
  hambantota: {
    title: "Hambantota Grains Cooperative",
    ingredient: "Kurakkan (Finger Millet)",
    cooperative: "Ruhunu Organic Dry Zone Farming Cooperative",
    altitude: "35m above sea level",
    description: "Our high-calcium Kurakkan is grown in the arid, mineral-rich soils of Wellawaya & Hambantota using ancient dry-zone rainwater harvesting techniques. Grown without chemical pesticides, it offers an exceptionally earthy, nutrient-dense profile.",
    purity: "Gluten-Free verified, zero trace synthetic pesticide load"
  },
  matara: {
    title: "Matara Coastal Plantations",
    ingredient: "Organic Coconut (Cocos nucifera)",
    cooperative: "Southern Sri Lanka Organic Coconut Guild",
    altitude: "10m above sea level",
    description: "Cold-pressed coconut kernel flour is sourced from pesticide-free multi-generation family estates on the Southern Coast. Rich in medium-chain triglycerides (MCTs), this fiber-rich base helps support digestion and slow energy release.",
    purity: "Non-GMO certified, unbleached, high natural fiber fraction"
  },
  kandy: {
    title: "Kandy Spice Forest Gardens",
    ingredient: "Ceylon Cinnamon & Cardamom",
    cooperative: "Central Highland Kandyan Forest Garden Alliance",
    altitude: "650m above sea level",
    description: "Premium Ceylon Cinnamon (Cinnamomum verum) and Cardamom pods are harvested in biodiverse forest gardens. High-grade quills are hand-peeled, conserving essential oil concentrations (cinnamaldehyde) and sweet, warming antioxidants.",
    purity: "Ultra-low coumarin profile Cinnamon, pure essential oil retention"
  }
};

function initSourcingMap() {
  const mapRegions = document.querySelectorAll('.map-region');
  const mapMarkers = document.querySelectorAll('.map-marker');
  const placeholder = document.querySelector('.sourcing-info-placeholder');
  const detailsPanel = document.querySelector('.sourcing-details');

  function activateSource(regionId) {
    const data = SOURCING_DATA[regionId];
    if (!data) return;

    // Highlight map elements
    mapRegions.forEach(r => {
      if (r.id === regionId || r.getAttribute('data-region') === regionId) {
        r.classList.add('active-source');
      } else {
        r.classList.remove('active-source');
      }
    });

    // Toggle content
    if (placeholder) placeholder.style.display = 'none';
    if (detailsPanel) {
      detailsPanel.classList.remove('active');
      
      // Update DOM
      detailsPanel.querySelector('.sourcing-title').textContent = data.title;
      detailsPanel.querySelector('.sourcing-subtitle').textContent = data.ingredient;
      detailsPanel.querySelector('.sourcing-description').textContent = data.description;
      detailsPanel.querySelector('.cooperative-val').textContent = data.cooperative;
      detailsPanel.querySelector('.altitude-val').textContent = data.altitude;
      detailsPanel.querySelector('.purity-val').textContent = data.purity;
      
      // Reflow display
      setTimeout(() => {
        detailsPanel.classList.add('active');
      }, 50);
    }
  }

  // Bind regions hover and click
  mapRegions.forEach(region => {
    region.addEventListener('click', () => {
      const regionId = region.id || region.getAttribute('data-region');
      if (regionId) activateSource(regionId);
    });
  });

  // Bind markers click
  mapMarkers.forEach(marker => {
    marker.addEventListener('click', () => {
      const regionId = marker.getAttribute('data-region');
      if (regionId) activateSource(regionId);
    });
  });

  // Activate Gotukola (Kurunegala) as default active source
  activateSource('kurunegala');
}

/* 
=========================================
  INGREDIENTS - LIVE FILTERS & DRAWER
=========================================
*/
const INGREDIENTS_DETAIL_DATA = {
  gotukola: {
    name: "Gotukola",
    scientific: "Centella asiatica",
    image: "images/gotukola.png",
    benefits: "Gotukola is celebrated in Ayurveda as a 'Medhya Rasayana' (brain tonic). Modern science shows it contains triterpenoids which stimulate collagen production, improve microcirculation, and support memory, cognitive performance, and nervous system health.",
    traditional: "Traditionally consumed as a 'Sambola' (fresh leaf salad) with raw coconut, lime, and red onions, or squeezed into herbal gruels ('Kenda') to refresh the body and enhance memory.",
    region: "Grown under shaded tree canopies in Kurunegala and Anuradhapura, harvesting young leaves only.",
    compounds: "Asiaticoside, Madecassoside, Asiatic Acid, Centelloside."
  },
  kurakkan: {
    name: "Kurakkan",
    scientific: "Eleusine coracana (Finger Millet)",
    image: "images/kurakkan.png",
    benefits: "A gluten-free grain loaded with dietary fiber, calcium, and amino acids. It has a low glycemic index, promoting prolonged energy levels, steady digestion, and balanced glucose absorption.",
    traditional: "The cornerstone of traditional Sri Lankan breakfasts, famously prepared as Kurakkan Halapa (wrapped in kanda leaves), string hoppers, or a warm morning porridge to sustain farmers during intense field labor.",
    region: "Rain-fed organic dry-zone fields of Hambantota and Monaragala.",
    compounds: "Polyphenols, Dietary Fiber, Calcium, Methionine, Lecithin."
  },
  mukunuwenna: {
    name: "Mukunuwenna",
    scientific: "Alternanthera sessilis (Sessile Joyweed)",
    image: "images/mukunuwenna.png",
    benefits: "Highly valued for its blood-purifying properties, iron content, and vitamin A. It supports eye health, liver function, digestive cooling, and general cellular vitality.",
    traditional: "Sautéed with freshly scraped coconut and curry leaves to create a delicious leafy accompaniment. Widely prescribed by Ayurvedic healers to treat fatigue and balance heating humors.",
    region: "Wet-zone marshy regions of Gampaha and Kalutara, cultivated in natural, organic water-beds.",
    compounds: "Beta-sitosterol, Iron, Lutein, Vitamin A, Saponins."
  },
  cardamom: {
    name: "Cardamom",
    scientific: "Elettaria cardamomum",
    image: "images/cardamom.png",
    benefits: "Rich in active essential oils that promote enzyme production, relieving bloating, indigestion, and wind. Possesses potent antimicrobial, anti-inflammatory, and detoxifying benefits.",
    traditional: "Known as 'Enasal' in Sri Lanka, it is used to flavor traditional sweets, herbal infusions, and therapeutic oils for breathing relief and digestive warming.",
    region: "High-altitude forest gardens of Kandy and Matale.",
    compounds: "1,8-cineole, Terpinyl Acetate, Limonene, Sabinene."
  },
  cinnamon: {
    name: "Ceylon Cinnamon",
    scientific: "Cinnamomum verum",
    image: "images/cinnamon.png",
    benefits: "True Ceylon Cinnamon is world-renowned for its high antioxidant capacity. It improves insulin sensitivity, supports cardiovascular health, and boasts exceptionally low coumarin levels compared to Cassia.",
    traditional: "Soba's botanical heart. Historically chewed raw for dental health, infused in morning teas, and used in every Sri Lankan therapeutic curry.",
    region: "Coastal sandy soils of Galle and Matara, where saline breezes boost essential oil grade.",
    compounds: "Cinnamaldehyde, Eugenol, Linalool, Polyphenols."
  },
  coconut: {
    name: "Coconut",
    scientific: "Cocos nucifera",
    image: "images/coconut.png",
    benefits: "Contains medium-chain triglycerides (MCTs) which travel straight to the liver to be used as clean, rapid fuel. Aids in digestive absorption and provides a creamy, comforting, nutrient-dense base.",
    traditional: "The lifeblood of the Sri Lankan culinary ritual. Squeezed fresh daily into milk, grated into sambols, and pressed into oil to nourish skin, hair, and internal systems.",
    region: "The fertile plains of the North-Western Coconut Triangle.",
    compounds: "Lauric Acid, Caprylic Acid, Dietary Fiber, MCTs."
  },
  ginger: {
    name: "Ginger",
    scientific: "Zingiber officinale",
    image: "images/ginger.png",
    benefits: "A robust digestive stimulant and anti-inflammatory agent. The active gingerols soothe the stomach lining, relieve morning sluggishness, and boost metabolic circulation.",
    traditional: "Crushed into hot Ceylon black tea to soothe coughs and colds, or consumed candied with palm jaggery to kindle 'Agni' (the digestive fire) before meals.",
    region: "Mid-country forest terraces of Kegalle.",
    compounds: "Gingerols, Shogaols, Zingiberene, Gingerdiols."
  },
  sesame: {
    name: "Sesame Seeds",
    scientific: "Sesamum indicum",
    image: "images/sesame.png",
    benefits: "An ancient source of healthy fats, calcium, iron, and zinc. Supports bone density, skin elasticity, thyroid hormone production, and heart health.",
    traditional: "Known as 'Thala', sesame seeds are caramelized with kithul treacle into traditional sweets or pressed into cooling oils for therapeutic body massages.",
    region: "Dry-zone scrub forests of Anuradhapura.",
    compounds: "Sesamin, Sesamolin, Vitamin E, Zinc, Iron, Calcium."
  }
};

function initIngredientCatalog() {
  const searchInput = document.querySelector('.search-input');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.ingredient-card');

  // Live Search & Filter handler
  function filterCatalog() {
    const query = searchInput.value.toLowerCase().trim();
    const activeCategory = document.querySelector('.filter-btn.active').getAttribute('data-filter');

    cards.forEach(card => {
      const name = card.querySelector('h3').textContent.toLowerCase();
      const scientific = card.querySelector('.ingredient-scientific').textContent.toLowerCase();
      const benefits = card.querySelector('.ingredient-card-benefits').textContent.toLowerCase();
      const category = card.getAttribute('data-category');

      const matchesSearch = name.includes(query) || scientific.includes(query) || benefits.includes(query);
      const matchesCategory = activeCategory === 'all' || category === activeCategory;

      if (matchesSearch && matchesCategory) {
        card.style.display = 'flex';
      } else {
        card.style.display = 'none';
      }
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', filterCatalog);
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filterCatalog();
    });
  });

  // Modal / Side drawer handler
  const readMoreBtns = document.querySelectorAll('.ingredient-card .btn');
  
  // Create Modal Drawer DOM elements dynamically
  const modalOverlay = document.createElement('div');
  modalOverlay.className = 'modal-overlay';
  modalOverlay.innerHTML = `
    <div class="modal-drawer">
      <button class="modal-close-btn" aria-label="Close panel">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
      <div class="modal-image">
        <img src="" alt="Ingredient illustration">
      </div>
      <div class="modal-title-row">
        <h2 id="modal-name">Ingredient Name</h2>
        <span id="modal-scientific" class="ingredient-scientific">Scientific name</span>
      </div>
      <div class="modal-section">
        <h4>Health Benefits</h4>
        <p id="modal-benefits">Benefits explanation.</p>
      </div>
      <div class="modal-section">
        <h4>Traditional Uses</h4>
        <p id="modal-traditional">Ayurvedic context.</p>
      </div>
      <div class="modal-section">
        <h4>Sourcing Region</h4>
        <div class="modal-source-grid">
          <div>
            <span class="stat-label">Growing Region</span>
            <div id="modal-region" class="stat-value">Region Name</div>
          </div>
          <div>
            <span class="stat-label">Key Bioactive Compounds</span>
            <div id="modal-compounds" class="stat-value">Compounds</div>
          </div>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modalOverlay);

  const closeBtn = modalOverlay.querySelector('.modal-close-btn');
  
  function openModal(ingredientKey) {
    const data = INGREDIENTS_DETAIL_DATA[ingredientKey];
    if (!data) return;

    modalOverlay.querySelector('.modal-image img').src = data.image;
    modalOverlay.querySelector('.modal-image img').alt = data.name;
    modalOverlay.querySelector('#modal-name').textContent = data.name;
    modalOverlay.querySelector('#modal-scientific').textContent = data.scientific;
    modalOverlay.querySelector('#modal-benefits').textContent = data.benefits;
    modalOverlay.querySelector('#modal-traditional').textContent = data.traditional;
    modalOverlay.querySelector('#modal-region').textContent = data.region;
    modalOverlay.querySelector('#modal-compounds').textContent = data.compounds;

    modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modalOverlay.classList.remove('active');
    document.body.style.overflow = 'auto';
  }

  readMoreBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const card = btn.closest('.ingredient-card');
      const key = card.getAttribute('data-ingredient');
      if (key) openModal(key);
    });
  });

  closeBtn.addEventListener('click', closeModal);
  
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });

  // Close modal with Escape key
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOverlay.classList.contains('active')) {
      closeModal();
    }
  });
}

/* 
=========================================
  SUBSCRIPTION & REFILLS CALENDAR
=========================================
*/
function initSubscriptionDashboard() {
  const calendarGrid = document.querySelector('.calendar-days-grid');
  const monthLabel = document.querySelector('.calendar-month');

  // Frequency triggers
  const freqButtons = document.querySelectorAll('.frequency-btn');
  freqButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      freqButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      showToast(`Refill frequency adjusted to every ${btn.textContent.trim()}`);
    });
  });

  // Subscription control actions
  const btnSkip = document.getElementById('btn-skip-delivery');
  const btnPause = document.getElementById('btn-pause-delivery');
  const btnFlavour = document.getElementById('btn-change-flavour');

  if (btnSkip) {
    btnSkip.addEventListener('click', () => {
      showToast("Next Refill shipment skipped successfully.", "info");
      // Update calendar visually
      const scheduledDay = document.querySelector('.calendar-day.scheduled-day');
      if (scheduledDay) {
        scheduledDay.className = 'calendar-day';
        const nextDate = parseInt(scheduledDay.textContent) + 7;
        const days = document.querySelectorAll('.calendar-day:not(.empty)');
        days.forEach(day => {
          if (parseInt(day.textContent) === nextDate) {
            day.className = 'calendar-day scheduled-day';
          }
        });
      }
    });
  }

  if (btnPause) {
    btnPause.addEventListener('click', () => {
      const isPaused = btnPause.textContent.trim() === "Pause Subscription";
      if (isPaused) {
        btnPause.textContent = "Resume Subscription";
        btnPause.className = "btn btn-secondary btn-sm";
        showToast("Subscription plan paused successfully.", "info");
      } else {
        btnPause.textContent = "Pause Subscription";
        btnPause.className = "btn btn-outline btn-sm";
        showToast("Subscription plan active and resumed!");
      }
    });
  }

  if (btnFlavour) {
    btnFlavour.addEventListener('click', () => {
      // Prompt modal flavour change simulation
      const flavours = ["Coffee Brew", "Golden Spice", "Classic Cacao", "Matcha Forest"];
      const currentIdx = Math.floor(Math.random() * flavours.length);
      const newFlavour = flavours[currentIdx];
      showToast(`Subscription flavour switched to ${newFlavour}`);
      
      const flavourLabel = document.getElementById('sub-current-flavour');
      if (flavourLabel) {
        flavourLabel.textContent = `Flavour: ${newFlavour}`;
      }
    });
  }

  // Draw Calendar Grid
  if (calendarGrid && monthLabel) {
    const date = new Date();
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    monthLabel.textContent = `${months[date.getMonth()]} ${date.getFullYear()}`;

    // Static display offsets matching current month (July 2026 starting on Wednesday)
    const firstDayIndex = 3; // Wednesday
    const totalDays = 31;
    
    calendarGrid.innerHTML = '';
    
    // Day abbreviations row
    const weekDays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
    weekDays.forEach(day => {
      const div = document.createElement('div');
      div.className = 'calendar-day-name';
      div.textContent = day;
      calendarGrid.appendChild(div);
    });

    // Empty spaces before start of month
    for (let i = 0; i < firstDayIndex; i++) {
      const div = document.createElement('div');
      div.className = 'calendar-day empty';
      calendarGrid.appendChild(div);
    }

    // Render numbers
    for (let dayNum = 1; dayNum <= totalDays; dayNum++) {
      const div = document.createElement('div');
      div.className = 'calendar-day';
      div.textContent = dayNum;

      // Mock Shipped Day (July 10, 2026)
      if (dayNum === 10) {
        div.classList.add('shipped-day');
      }

      // Mock Scheduled Refill Day (July 24, 2026)
      if (dayNum === 24) {
        div.classList.add('scheduled-day');
      }

      div.addEventListener('click', () => {
        if (dayNum === 10) {
          showToast("Batch QA Verification SB-2026-07A dispatched on July 10", "info");
        } else if (dayNum === 24) {
          showToast("Estimated delivery scheduled on July 24", "info");
        } else {
          showToast(`Selected date: July ${dayNum}`, "info");
        }
      });

      calendarGrid.appendChild(div);
    }
  }
}

/* 
=========================================
  NOTIFICATIONS CENTER
=========================================
*/
function initNotificationsCenter() {
  const notifCards = document.querySelectorAll('.notification-item-card');
  const tabButtons = document.querySelectorAll('.filter-btn');
  const markAllBtn = document.getElementById('btn-mark-all-read');

  // Tab Filtering
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      tabButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');

      notifCards.forEach(card => {
        const isUnread = card.classList.contains('unread');
        const category = card.getAttribute('data-category');

        if (filter === 'all') {
          card.style.display = 'flex';
        } else if (filter === 'unread') {
          card.style.display = isUnread ? 'flex' : 'none';
        } else {
          card.style.display = category === filter ? 'flex' : 'none';
        }
      });
    });
  });

  // Individual read toggle
  notifCards.forEach(card => {
    card.addEventListener('click', () => {
      if (card.classList.contains('unread')) {
        card.classList.remove('unread');
        
        // Remove unread dot element
        const dot = card.querySelector('.notification-unread-dot');
        if (dot) dot.remove();

        if (unreadNotificationsCount > 0) {
          unreadNotificationsCount--;
          updateNotificationBadge();
        }

        showToast("Marked as read");
      }
    });
  });

  // Mark all as read action
  if (markAllBtn) {
    markAllBtn.addEventListener('click', () => {
      let markedCount = 0;
      notifCards.forEach(card => {
        if (card.classList.contains('unread')) {
          card.classList.remove('unread');
          const dot = card.querySelector('.notification-unread-dot');
          if (dot) dot.remove();
          markedCount++;
        }
      });

      if (markedCount > 0) {
        unreadNotificationsCount = 0;
        updateNotificationBadge();
        showToast("All notifications marked as read!");
      } else {
        showToast("No unread notifications.", "info");
      }
    });
  }
}

/* 
=========================================
  ACCOUNT SETTINGS - PANEL SWAPPING & SAVING
=========================================
*/
function initAccountSettings() {
  const navItems = document.querySelectorAll('.account-nav-item');
  const panels = document.querySelectorAll('.account-panel');
  const profileForm = document.getElementById('account-profile-form');
  const preferencesForm = document.getElementById('account-preferences-form');
  const securityForm = document.getElementById('account-security-form');
  
  // Tab panels swap
  navItems.forEach(item => {
    item.querySelector('button').addEventListener('click', () => {
      navItems.forEach(i => i.classList.remove('active'));
      item.classList.add('active');

      const targetPanelId = item.getAttribute('data-panel');

      panels.forEach(panel => {
        if (panel.id === targetPanelId) {
          panel.classList.add('active');
        } else {
          panel.classList.remove('active');
        }
      });
    });
  });

  // Flavour Swatches active trigger
  const swatches = document.querySelectorAll('.flavour-swatch');
  swatches.forEach(swatch => {
    swatch.addEventListener('click', () => {
      swatches.forEach(s => s.classList.remove('active'));
      swatch.classList.add('active');
      showToast(`Pre-selection flavour saved: ${swatch.querySelector('.flavour-swatch-name').textContent}`);
    });
  });

  // Theme Toggles
  const themeBtns = document.querySelectorAll('.theme-btn');
  themeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      themeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      showToast(`Interface theme preference set to: ${btn.textContent.trim()}`);
    });
  });

  // Form submission simulators
  if (profileForm) {
    profileForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      // Update welcome text if changed
      const nameInput = document.getElementById('acc-name');
      if (nameInput) {
        const value = nameInput.value.trim().split(' ')[0];
        // Visual profile header change
        const profileHeader = document.querySelector('.account-profile-summary h3');
        if (profileHeader) profileHeader.textContent = nameInput.value.trim();
      }

      showToast("Profile details updated successfully!");
    });
  }

  if (preferencesForm) {
    preferencesForm.addEventListener('submit', (e) => {
      e.preventDefault();
      showToast("User preferences saved successfully!");
    });
  }

  if (securityForm) {
    securityForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const newPass = document.getElementById('acc-new-pass').value;
      const confPass = document.getElementById('acc-confirm-pass').value;

      if (newPass !== confPass) {
        showToast("Password confirmation mismatch!", "info");
        return;
      }

      // Reset fields
      document.getElementById('acc-current-pass').value = '';
      document.getElementById('acc-new-pass').value = '';
      document.getElementById('acc-confirm-pass').value = '';

      showToast("Password successfully changed!");
    });
  }
}
