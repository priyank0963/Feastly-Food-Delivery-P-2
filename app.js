const body = document.body;
const menuButton = document.querySelector(".menu-btn");
const mobileMenu = document.querySelector("[data-mobile-menu]");
const backdrop = document.querySelector("[data-modal-backdrop]");
const cartDrawer = document.querySelector("[data-cart-drawer]");
const cartItems = document.querySelector("[data-cart-items]");
const cartEmpty = document.querySelector("[data-cart-empty]");
const cartTotal = document.querySelector("[data-cart-total]");
const toast = document.querySelector("[data-toast]");
const productGrid = document.querySelector("[data-product-grid]");
const productCards = Array.from(document.querySelectorAll(".product"));
const searchInput = document.querySelector("[data-search-input]");
const searchResults = document.querySelector("[data-search-results]");
const cart = new Map();

const modals = {
  search: document.querySelector("[data-search-modal]"),
  signin: document.querySelector("[data-signin-modal]"),
  pincode: document.querySelector("[data-pincode-modal]"),
  contact: document.querySelector("[data-contact-modal]"),
  partner: document.querySelector("[data-partner-modal]"),
};

const formatPrice = (value) => `Rs. ${value.toFixed(2)}`;

const getProductFromCard = (card) => ({
  name: card.dataset.name,
  price: Number(card.dataset.price),
  category: card.dataset.category,
  image: card.querySelector("img").getAttribute("src"),
});

const allProducts = productCards.map(getProductFromCard);

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2200);
}

function setBackdrop(active) {
  const modalOpen = Object.values(modals).some((modal) => modal?.open);
  const drawerOpen = cartDrawer.classList.contains("is-open");
  backdrop.classList.toggle("is-active", active ?? modalOpen || drawerOpen);
  body.classList.toggle("no-scroll", active ?? modalOpen || drawerOpen);
}

function closeMobileMenu() {
  mobileMenu.classList.remove("is-open");
  menuButton.classList.remove("is-open");
  menuButton.setAttribute("aria-expanded", "false");
}

function openModal(modal) {
  closeMobileMenu();
  if (!modal.open) {
    modal.showModal();
  }
  setBackdrop(true);

  const firstField = modal.querySelector("input, select, textarea, button");
  window.setTimeout(() => firstField?.focus(), 60);
}

function closeModal(modal) {
  if (modal?.open) {
    modal.close();
  }
  setBackdrop();
}

function closeAllOverlays() {
  Object.values(modals).forEach(closeModal);
  closeCart();
  closeMobileMenu();
  setBackdrop(false);
}

function openCart() {
  closeMobileMenu();
  cartDrawer.classList.add("is-open");
  cartDrawer.setAttribute("aria-hidden", "false");
  setBackdrop(true);
}

function closeCart() {
  cartDrawer.classList.remove("is-open");
  cartDrawer.setAttribute("aria-hidden", "true");
  setBackdrop();
}

function updateCartBadges() {
  const count = Array.from(cart.values()).reduce((total, item) => total + item.quantity, 0);
  document.querySelectorAll("[data-cart-count], [data-cart-count-mobile]").forEach((badge) => {
    badge.textContent = count;
  });
}

function renderCart() {
  cartItems.innerHTML = "";
  let total = 0;

  cart.forEach((item) => {
    total += item.price * item.quantity;

    const line = document.createElement("div");
    line.className = "cart-line";
    line.innerHTML = `
      <img src="${item.image}" alt="${item.name}">
      <div>
        <h3>${item.name}</h3>
        <p>${formatPrice(item.price)}</p>
        <div class="quantity" aria-label="Quantity controls for ${item.name}">
          <button type="button" data-decrease="${item.name}" aria-label="Remove one ${item.name}">-</button>
          <strong>${item.quantity}</strong>
          <button type="button" data-increase="${item.name}" aria-label="Add one ${item.name}">+</button>
        </div>
      </div>
    `;
    cartItems.appendChild(line);
  });

  cartEmpty.classList.toggle("is-hidden", cart.size > 0);
  cartTotal.textContent = formatPrice(total);
  updateCartBadges();
}

function addToCart(product) {
  const current = cart.get(product.name);
  cart.set(product.name, {
    ...product,
    quantity: current ? current.quantity + 1 : 1,
  });
  renderCart();
  showToast(`${product.name} added to cart`);
}

function changeQuantity(name, direction) {
  const item = cart.get(name);
  if (!item) return;

  const nextQuantity = item.quantity + direction;
  if (nextQuantity <= 0) {
    cart.delete(name);
  } else {
    cart.set(name, { ...item, quantity: nextQuantity });
  }

  renderCart();
}

function filterProducts(category) {
  productCards.forEach((card) => {
    const matches = category === "all" || card.dataset.category.includes(category);
    card.classList.toggle("is-hidden", !matches);
  });
}

function sortProducts(type) {
  const sorted = [...productCards].sort((a, b) => {
    const priceA = Number(a.dataset.price);
    const priceB = Number(b.dataset.price);

    if (type === "price-low") return priceA - priceB;
    if (type === "price-high") return priceB - priceA;
    return productCards.indexOf(a) - productCards.indexOf(b);
  });

  sorted.forEach((card) => productGrid.appendChild(card));
}

function renderSearchResults(query = "") {
  const term = query.trim().toLowerCase();
  const matches = allProducts.filter((product) => {
    return product.name.toLowerCase().includes(term) || product.category.includes(term);
  });

  searchResults.innerHTML = "";

  if (!term) {
    searchResults.innerHTML = "<p>Start typing to find curries, paneer meals, and comfort plates.</p>";
    return;
  }

  if (!matches.length) {
    searchResults.innerHTML = "<p>No product found. Try searching for paneer or curry.</p>";
    return;
  }

  matches.forEach((product) => {
    const result = document.createElement("div");
    result.className = "search-result";
    result.innerHTML = `
      <img src="${product.image}" alt="${product.name}">
      <div>
        <strong>${product.name}</strong>
        <p>${formatPrice(product.price)}</p>
      </div>
      <button type="button" data-search-add="${product.name}">Add</button>
    `;
    searchResults.appendChild(result);
  });
}

menuButton.addEventListener("click", () => {
  const isOpen = mobileMenu.classList.toggle("is-open");
  menuButton.classList.toggle("is-open", isOpen);
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

mobileMenu.addEventListener("click", (event) => {
  if (event.target.matches("a")) {
    closeMobileMenu();
  }
});

document.querySelectorAll("[data-open-search]").forEach((button) => {
  button.addEventListener("click", () => {
    renderSearchResults(searchInput.value);
    openModal(modals.search);
  });
});

document.querySelectorAll("[data-open-signin]").forEach((button) => {
  button.addEventListener("click", () => openModal(modals.signin));
});

document.querySelector("[data-open-pincode]").addEventListener("click", () => openModal(modals.pincode));
document.querySelector("[data-open-contact]").addEventListener("click", () => openModal(modals.contact));
document.querySelector("[data-open-partner]").addEventListener("click", () => openModal(modals.partner));

document.querySelectorAll("[data-open-cart]").forEach((button) => {
  button.addEventListener("click", openCart);
});

document.querySelector("[data-close-cart]").addEventListener("click", closeCart);

document.querySelectorAll("[data-close-modal]").forEach((button) => {
  button.addEventListener("click", () => closeModal(button.closest("dialog")));
});

backdrop.addEventListener("click", closeAllOverlays);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeAllOverlays();
  }
});

productCards.forEach((card) => {
  card.querySelector("[data-add-cart]").addEventListener("click", () => {
    addToCart(getProductFromCard(card));
  });
});

cartItems.addEventListener("click", (event) => {
  const increase = event.target.closest("[data-increase]");
  const decrease = event.target.closest("[data-decrease]");

  if (increase) changeQuantity(increase.dataset.increase, 1);
  if (decrease) changeQuantity(decrease.dataset.decrease, -1);
});

document.querySelectorAll("[data-filter]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-filter]").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    filterProducts(button.dataset.filter);
  });
});

document.querySelector("[data-sort-products]").addEventListener("change", (event) => {
  sortProducts(event.target.value);
});

searchInput.addEventListener("input", (event) => renderSearchResults(event.target.value));

searchResults.addEventListener("click", (event) => {
  const button = event.target.closest("[data-search-add]");
  if (!button) return;

  const product = allProducts.find((item) => item.name === button.dataset.searchAdd);
  addToCart(product);
});

document.querySelector("[data-checkout]").addEventListener("click", () => {
  if (!cart.size) {
    showToast("Add at least one item before checkout");
    return;
  }
  showToast("Checkout preview ready. Payment gateway can be connected next.");
});

document.querySelector("[data-signin-form]").addEventListener("submit", (event) => {
  event.preventDefault();
  event.currentTarget.querySelector("[data-signin-message]").textContent =
    "Signed in successfully for this demo.";
  showToast("Welcome back to Feastly");
});

document.querySelector("[data-pincode-form]").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const value = form.pincode.value.trim();
  const message = form.querySelector("[data-pincode-message]");

  if (/^400\d{3}$/.test(value)) {
    message.textContent = "Good news. Feastly delivers to this Mumbai pin code.";
    showToast("Delivery available");
  } else {
    message.textContent = "Sorry, delivery is currently limited to Mumbai pin codes starting with 400.";
  }
});

document.querySelector("[data-contact-form]").addEventListener("submit", (event) => {
  event.preventDefault();
  event.currentTarget.reset();
  event.currentTarget.querySelector("[data-contact-message]").textContent =
    "Thanks. Your message has been prepared for the Feastly team.";
  showToast("Message sent");
});

document.querySelector("[data-partner-form]").addEventListener("submit", (event) => {
  event.preventDefault();
  event.currentTarget.reset();
  event.currentTarget.querySelector("[data-partner-message]").textContent =
    "Thank you. Feastly will contact you about partnership options.";
  showToast("Partner request saved");
});

Object.values(modals).forEach((modal) => {
  modal.addEventListener("close", () => setBackdrop());
});

renderCart();
renderSearchResults();
