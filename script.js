// ==========================================
// 1. БАЗА ДАНИХ
// ==========================================

const products = [
  {
    id: 1,
    gender: "male",
    isSale: false,
    city: "kyiv",
    type: "t-shirt",
    title: "Graffiti T-shirt",
    price: 800,
    img: "assets/img/tshirt-kyiv-1.png",
    imgHover: "assets/img/tshirt-kyiv-2.png",
    desc: "Stylish urban t-shirt inspired by Kyiv street art.",
  },
  {
    id: 2,
    gender: "female",
    isSale: true,
    oldPrice: 1500,
    city: "kyiv",
    type: "hoodie",
    title: "Urban Style Hoodie",
    price: 1200,
    img: "assets/img/hoodie-kyiv-1.png",
    imgHover: "assets/img/hoodie-kyiv-2.png",
    desc: "Comfortable hoodie reflecting the spirit of the capital.",
  },
  {
    id: 3,
    gender: "male",
    isSale: true,
    oldPrice: 1500,
    city: "kharkiv",
    type: "hoodie",
    title: "Kharkiv Concrete",
    price: 1200,
    img: "assets/img/hoodie-kharkiv.png",
    imgHover: "assets/img/hoodie-kharkiv-2.png",
    desc: "Bold design inspired by Kharkiv constructivism.",
  },
  {
    id: 4,
    gender: "female",
    isSale: false,
    city: "lviv",
    type: "t-shirt",
    title: "Lviv Architecture",
    price: 950,
    img: "assets/img/tshirt-lviv.png",
    imgHover: "assets/img/tshirt-lviv-2.png",
    desc: "T-shirt featuring classic Lviv architecture elements.",
  },
];

const citySectionData = {
  kyiv: {
    img: "assets/img/collage-kyiv.png",
    title: "KYIV DROP",
    desc: "The heartbeat of Ukraine. Concrete brutalism mixed with vibrant street art.",
  },
  lviv: {
    img: "assets/img/collage-lviv.png",
    title: "LVIV DROP",
    desc: "Ancient walls, coffee culture, and hidden artistic courtyards.",
  },
  kharkiv: {
    img: "assets/img/collage-kharkiv.png",
    title: "KHARKIV DROP",
    desc: "Constructivism and iron will. Industrial aesthetics for the brave.",
  },
};

// ==========================================
// 2. СТАН
// ==========================================

let cart = JSON.parse(localStorage.getItem("cart")) || [];
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
let activeFilters = { gender: "all", city: "all", search: "" };

// ==========================================
// 3. ОСНОВНІ ФУНКЦІЇ
// ==========================================

function updateCounters() {
  const cartEl = document.getElementById("cartCount");
  const favEl = document.getElementById("favCount");
  if (cartEl) cartEl.innerText = cart.length;
  if (favEl) favEl.innerText = favorites.length;
}

function addToCart(id, size) {
  const product = products.find((p) => p.id === id);
  if (product) {
    const cartItem = { ...product, selectedSize: size || "M" };
    cart.push(cartItem);
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCounters();
    alert(`Added to cart: ${product.title} (Size: ${cartItem.selectedSize})`);
  }
}

function removeFromCart(index) {
  cart.splice(index, 1);
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCounters();
  renderCartPage();
}

function toggleFav(id) {
  if (favorites.includes(id)) {
    favorites = favorites.filter((favId) => favId !== id);
  } else {
    favorites.push(id);
  }
  localStorage.setItem("favorites", JSON.stringify(favorites));
  updateCounters();

  if (document.getElementById("bestsellersGrid")) renderBestsellers();
  if (document.getElementById("favoritesGrid")) renderFavoritesPage();
  if (document.getElementById("collectionsGrid")) renderCatalog();

  const activeCityRadio = document.querySelector(
    'input[name="citySelector"]:checked',
  );
  if (document.getElementById("cityDynamicGrid") && activeCityRadio) {
    updateShopByCity(activeCityRadio.value);
  }
}

// ==========================================
// 4. ЛОГІКА РЕНДЕРУ
// ==========================================

// --- Cart ---
function renderCartPage() {
  const container = document.getElementById("cartItemsContainer");
  if (!container) return;
  container.innerHTML = "";

  if (cart.length === 0) {
    container.innerHTML = "<p>Your cart is empty.</p>";
    if (document.getElementById("cartSubtotal"))
      document.getElementById("cartSubtotal").innerText = "0 UAH";
    if (document.getElementById("cartTotal"))
      document.getElementById("cartTotal").innerText = "0 UAH";
    return;
  }

  let total = 0;
  cart.forEach((item, index) => {
    total += item.price;
    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = `
            <img src="${item.img}" class="cart-img">
            <div class="cart-info">
                <h4>${item.title}</h4>
                <p style="font-size: 0.9rem; color: #666; margin-bottom: 5px;">Size: ${item.selectedSize}</p>
                <p>${item.price} UAH</p>
            </div>
            <button class="remove-btn" onclick="removeFromCart(${index})">Remove</button>
        `;
    container.appendChild(row);
  });

  if (document.getElementById("cartSubtotal"))
    document.getElementById("cartSubtotal").innerText = total + " UAH";
  if (document.getElementById("cartTotal"))
    document.getElementById("cartTotal").innerText = total + " UAH";
}

// --- Favorites ---
function renderFavoritesPage() {
  const grid = document.getElementById("favoritesGrid");
  if (!grid) return;
  grid.innerHTML = "";
  const favProducts = products.filter((p) => favorites.includes(p.id));

  if (favProducts.length === 0) {
    grid.innerHTML = "<p>Your wishlist is empty.</p>";
    return;
  }

  favProducts.forEach((p) => {
    const saleBadge = p.isSale ? '<div class="badge-sale">Sale</div>' : "";
    const priceHtml = p.isSale
      ? `<span class="current-price" style="color:var(--orange-accent); margin-right:10px;">${p.price} UAH</span> <span class="old-price">${p.oldPrice} UAH</span>`
      : `<span>${p.price} UAH</span>`;
    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `
            <div class="img-wrapper" onclick="window.location.href='product.html?id=${p.id}'">
                <img src="${p.img}" class="img-main">
                <img src="${p.imgHover}" class="img-hover">
                ${saleBadge}
            </div>
            <div class="card-header">
                <h3>${p.title}</h3>
                <div class="card-heart" onclick="toggleFav(${p.id})">
                    <img src="assets/icons/heart-filled.svg" alt="Remove">
                </div>
            </div>
            <div class="price-row">${priceHtml}</div>
        `;
    grid.appendChild(card);
  });
}

// --- Catalog ---
function renderCatalog() {
  const grid = document.getElementById("collectionsGrid");
  if (!grid) return;
  grid.innerHTML = "";

  const filteredProducts = products.filter((p) => {
    const matchGender =
      activeFilters.gender === "all" || p.gender === activeFilters.gender;
    const matchCity =
      activeFilters.city === "all" || p.city === activeFilters.city;
    const searchTerm = activeFilters.search.toLowerCase().trim();
    const matchSearch =
      searchTerm === "" ||
      p.title.toLowerCase().includes(searchTerm) ||
      p.desc.toLowerCase().includes(searchTerm);
    return matchGender && matchCity && matchSearch;
  });

  if (filteredProducts.length === 0) {
    grid.innerHTML =
      '<p style="grid-column: 1/-1; text-align: center;">No products found.</p>';
    return;
  }

  filteredProducts.forEach((p) => {
    const isFav = favorites.includes(p.id);
    const heartIcon = isFav
      ? "assets/icons/heart-filled.svg"
      : "assets/icons/heart.svg";
    const saleBadge = p.isSale ? '<div class="badge-sale">Sale</div>' : "";
    const priceHtml = p.isSale
      ? `<span class="current-price" style="color:var(--orange-accent); margin-right:10px;">${p.price} UAH</span> <span class="old-price">${p.oldPrice} UAH</span>`
      : `<span>${p.price} UAH</span>`;
    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `
          <div class="img-wrapper" onclick="window.location.href='product.html?id=${p.id}'">
              <img src="${p.img}" class="img-main">
              <img src="${p.imgHover}" class="img-hover">
              ${saleBadge}
          </div>
          <div class="card-header">
              <h3>${p.title}</h3>
              <div class="card-heart" onclick="event.stopPropagation(); toggleFav(${p.id})">
                  <img src="${heartIcon}" alt="Fav">
              </div>
          </div>
          <div class="price-row">${priceHtml}</div>
      `;
    grid.appendChild(card);
  });
}

// --- Home: Bestsellers ---
function renderBestsellers(genderFilter = "all") {
  const grid = document.getElementById("bestsellersGrid");
  if (!grid) return;
  grid.innerHTML = "";

  const filteredItems = products.filter(
    (p) => genderFilter === "all" || p.gender === genderFilter,
  );
  if (filteredItems.length === 0) {
    grid.innerHTML = "<p>No items found.</p>";
    return;
  }

  filteredItems.forEach((p) => {
    const isFav = favorites.includes(p.id);
    const heartIcon = isFav
      ? "assets/icons/heart-filled.svg"
      : "assets/icons/heart.svg";
    const saleBadge = p.isSale ? '<div class="badge-sale">Sale</div>' : "";
    const priceHtml = p.isSale
      ? `<span class="current-price" style="color:var(--orange-accent); margin-right:10px;">${p.price} UAH</span> <span class="old-price">${p.oldPrice} UAH</span>`
      : `<span>${p.price} UAH</span>`;
    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `
            <div class="img-wrapper" onclick="window.location.href='product.html?id=${p.id}'">
                <img src="${p.img}" class="img-main">
                <img src="${p.imgHover}" class="img-hover">
                ${saleBadge}
            </div>
            <div class="card-header">
                <h3>${p.title}</h3>
                <div class="card-heart" onclick="event.stopPropagation(); toggleFav(${p.id})">
                    <img src="${heartIcon}" alt="Fav">
                </div>
            </div>
            <div class="price-row">${priceHtml}</div>
        `;
    grid.appendChild(card);
  });
}

// --- Home: City Carousel ---
function initCityCarousel() {
  const slides = document.querySelectorAll(".city-slide");
  if (slides.length === 0) return;
  let currentSlideIndex = 0;
  function showSlide(index) {
    slides.forEach((slide) => slide.classList.remove("active"));
    if (index >= slides.length) currentSlideIndex = 0;
    else if (index < 0) currentSlideIndex = slides.length - 1;
    else currentSlideIndex = index;
    slides[currentSlideIndex].classList.add("active");
  }
  document
    .querySelectorAll(".next-slide")
    .forEach((btn) =>
      btn.addEventListener("click", () => showSlide(currentSlideIndex + 1)),
    );
  document
    .querySelectorAll(".prev-slide")
    .forEach((btn) =>
      btn.addEventListener("click", () => showSlide(currentSlideIndex - 1)),
    );
}

// --- Home: Shop By City ---
function updateShopByCity(cityKey) {
  const data = citySectionData[cityKey];
  const imgEl = document.getElementById("dynamicCityImg");
  const titleEl = document.getElementById("dynamicCityTitle");
  const descEl = document.getElementById("dynamicCityDesc");
  const gridEl = document.getElementById("cityDynamicGrid");

  if (imgEl && data) {
    imgEl.style.opacity = 0;
    setTimeout(() => {
      imgEl.src = data.img;
      imgEl.style.opacity = 1;
    }, 200);
  }
  if (titleEl && data) titleEl.innerText = data.title;
  if (descEl && data) descEl.innerText = data.desc;

  if (gridEl) {
    gridEl.innerHTML = "";
    const filtered = products.filter((p) => p.city === cityKey).slice(0, 2);
    if (filtered.length === 0) {
      gridEl.innerHTML = "<p>Coming soon...</p>";
      return;
    }
    filtered.forEach((p) => {
      const isFav = favorites.includes(p.id);
      const heartIcon = isFav
        ? "assets/icons/heart-filled.svg"
        : "assets/icons/heart.svg";
      const saleBadge = p.isSale ? '<div class="badge-sale">Sale</div>' : "";
      const priceHtml = p.isSale
        ? `<span class="current-price" style="color:var(--orange-accent); margin-right:10px;">${p.price} UAH</span> <span class="old-price">${p.oldPrice} UAH</span>`
        : `<span>${p.price} UAH</span>`;
      const card = document.createElement("div");
      card.className = "product-card";
      card.innerHTML = `
            <div class="img-wrapper" onclick="window.location.href='product.html?id=${p.id}'">
                <img src="${p.img}" class="img-main">
                <img src="${p.imgHover}" class="img-hover">
                ${saleBadge}
            </div>
            <div class="card-header">
                <h3>${p.title}</h3>
                <div class="card-heart" onclick="event.stopPropagation(); toggleFav(${p.id})">
                    <img src="${heartIcon}" alt="Fav">
                </div>
            </div>
            <div class="price-row">${priceHtml}</div>
        `;
      gridEl.appendChild(card);
    });
  }
}

// --- Product Page ---
function initProductPage() {
  const urlParams = new URLSearchParams(window.location.search);
  const productId = parseInt(urlParams.get("id"));
  const product = products.find((p) => p.id === productId);
  if (product && document.getElementById("pTitle")) {
    document.getElementById("pImgMain").src = product.img;
    document.getElementById("pTitle").innerText = product.title;
    document.getElementById("pPrice").innerText = product.price + " UAH";
    document.getElementById("pDesc").innerText =
      product.desc || "No description.";

    const sizeBtns = document.querySelectorAll(".size-btn");
    let currentSize = "M";
    sizeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        sizeBtns.forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        currentSize = btn.innerText;
      });
    });
    const addBtn = document.querySelector("#addToCartBtn");
    if (addBtn) addBtn.onclick = () => addToCart(product.id, currentSize);
  }
}

// ==========================================
// 5. ІНІЦІАЛІЗАЦІЯ
// ==========================================

document.addEventListener("DOMContentLoaded", () => {
  updateCounters();

  // Burger Menu
  const burgerBtn = document.querySelector(".burger-btn");
  const navMenu = document.querySelector(".nav-menu");
  if (burgerBtn && navMenu) {
    burgerBtn.addEventListener("click", () => {
      burgerBtn.classList.toggle("active");
      navMenu.classList.toggle("active");
      document.body.style.overflow = navMenu.classList.contains("active")
        ? "hidden"
        : "";
    });
    navMenu.querySelectorAll("a").forEach((link) => {
      if (!link.classList.contains("dropdown-trigger")) {
        link.addEventListener("click", () => {
          burgerBtn.classList.remove("active");
          navMenu.classList.remove("active");
          document.body.style.overflow = "";
        });
      }
    });
  }

  // Mobile Dropdown
  const dropdownTrigger = document.querySelector(".dropdown-trigger");
  if (dropdownTrigger) {
    dropdownTrigger.addEventListener("click", (e) => {
      if (window.innerWidth <= 900) {
        e.preventDefault();
        dropdownTrigger.closest(".dropdown").classList.toggle("active");
      }
    });
  }

  // Search Logic
  const searchInput = document.querySelector(".search-box input");
  const searchBtn = document.querySelector(".search-btn");
  function handleSearch() {
    const query = searchInput.value.trim();
    if (query)
      window.location.href = `collections.html?search=${encodeURIComponent(query)}`;
  }
  if (searchInput && searchBtn) {
    searchBtn.addEventListener("click", handleSearch);
    searchInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") handleSearch();
    });
  }

  // Page Specific Inits
  if (document.getElementById("bestsellersGrid")) {
    initCityCarousel();
    renderBestsellers();
    document.querySelectorAll(".g-filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document
          .querySelectorAll(".g-filter-btn")
          .forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderBestsellers(btn.dataset.gender);
      });
    });
    const cityRadios = document.querySelectorAll('input[name="citySelector"]');
    if (cityRadios.length) {
      cityRadios.forEach((radio) =>
        radio.addEventListener("change", (e) =>
          updateShopByCity(e.target.value),
        ),
      );
      updateShopByCity("kyiv");
    }
  }

  if (document.getElementById("collectionsGrid")) {
    const params = new URLSearchParams(window.location.search);
    const urlFilter = params.get("filter");
    const searchQuery = params.get("search");

    if (urlFilter && ["kyiv", "lviv", "kharkiv", "all"].includes(urlFilter)) {
      activeFilters.city = urlFilter;
      document
        .querySelectorAll('.filter-btn[data-type="city"]')
        .forEach((btn) => {
          btn.classList.remove("active");
          if (btn.dataset.value === urlFilter) btn.classList.add("active");
        });
    }
    if (searchQuery) {
      activeFilters.search = searchQuery;
      if (searchInput) searchInput.value = searchQuery;
      const pageTitle = document.querySelector(".page-title");
      if (pageTitle)
        pageTitle.innerText = `SEARCH: "${searchQuery.toUpperCase()}"`;
    }
    renderCatalog();
    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        activeFilters[e.target.dataset.type] = e.target.dataset.value;
        e.target.parentElement
          .querySelectorAll(".filter-btn")
          .forEach((b) => b.classList.remove("active"));
        e.target.classList.add("active");
        renderCatalog();
      });
    });
  }

  if (document.getElementById("favoritesGrid")) renderFavoritesPage();
  if (document.getElementById("cartItemsContainer")) renderCartPage();
  if (document.getElementById("pTitle")) initProductPage();

  const authTabs = document.querySelectorAll(".auth-tab");
  if (authTabs.length > 0) {
    authTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        document
          .querySelectorAll(".auth-tab")
          .forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        document
          .querySelectorAll(".auth-form-container")
          .forEach((f) => f.classList.remove("active"));
        document.getElementById(tab.dataset.target).classList.add("active");
      });
    });
  }
});
