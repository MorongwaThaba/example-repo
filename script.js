// localStorage
const CART_KEY = "cart";
// sessionStorage
const FONT_KEY = "fontPreference";
// cookies
const COOKIE_CONSENT_KEY = "cookieConsent";
const CURRENCY_COOKIE_KEY = "currency";
const USERNAME_COOKIE_KEY = "username";

const PRODUCTS = [
  { name: "30” Waterwave frontal Unit", price: 4499.0 },
  { name: "20” Straight Peruvian", price: 3294.0 },
  { name: "24” Luxe Frontal Unit", price: 7850.0 },
  { name: "26” Vietnamese Curly frontal Unit", price: 5199.0 },
];

// initialize
function init() {
  setupCookieConsentBanner();
  loadAndApplyFontPreference();
  setupPreferenceButtons();
  cartButtons();
  loadCartFromLocalStorage();
  greetUserFromCookie();
  loadCurrencyFromCookieToUI();
  registerServiceWorker();
}

document.addEventListener("DOMContentLoaded", init);

// Reset cart / preferences buttons
function cartButtons() {
  const clearCartBtn = document.getElementById("clearCartBtn");
  const resetPrefsBtn = document.getElementById("resetPrefsBtn");

  clearCartBtn.addEventListener("click", function () {
    clearCart();
  });

  resetPrefsBtn.addEventListener("click", function () {
    resetPreferences();
  });
}

// control buttons
function setupPreferenceButtons() {
  const saveNameBtn = document.getElementById("saveNameBtn");
  const saveCurrencyBtn = document.getElementById("saveCurrencyBtn");
  const applyFontBtn = document.getElementById("applyFontBtn");

  // Username (cookie)
  saveNameBtn.addEventListener("click", function () {
    const input = document.getElementById("usernameInput");
    const value = input.value;

    if (value !== null && value !== "") {
      setCookie(USERNAME_COOKIE_KEY, value, 365);
      greetUserFromCookie();
      alert("Welcome, your name has been saved!");
    } else {
      alert("Please enter a valid name.");
    }
  });

  // Currency preference (cookie)
  saveCurrencyBtn.addEventListener("click", function () {
    const select = document.getElementById("currencySelect");
    const currency = select.value;

    setCookie(CURRENCY_COOKIE_KEY, currency, 365);
    updateTotalsUI();
    alert("Currency preference saved.");
  });

  // Font preference (sessionStorage)
  applyFontBtn.addEventListener("click", function () {
    const select = document.getElementById("fontSelect");
    const font = select.value;

    sessionStorage.setItem(FONT_KEY, font);
    applyFont(font);
    alert("Font saved for this session only.");
  });
}

// Cart (localStorage)
// JSON.parse
function getCart() {
  const raw = localStorage.getItem(CART_KEY);

  if (raw === null || raw === "") {
    return [];
  }
  try {
    const parsed = JSON.parse(raw);
    if (parsed && parsed.length) {
      return parsed;
    }
  } catch (error) {
    // if JSON.parse fails
  }
  return [];
}
// save cart
function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}
// add to cart
function addToCart(name, price) {
  const cart = getCart();
  let i = 0;
  let found = false;

  while (i < cart.length) {
    if (cart[i].name === name) {
      cart[i].quantity = cart[i].quantity + 1;
      found = true;
    }
    i = i + 1;
  }

  if (found === false) {
    cart.push({ name: name, price: price, quantity: 1 });
  }

  saveCart(cart);
  renderCart(cart);
}
// change quantity
function changeQuantity(name, delta) {
  const cart = getCart();
  let i = 0;

  while (i < cart.length) {
    if (cart[i].name === name) {
      cart[i].quantity = cart[i].quantity + delta;

      if (cart[i].quantity <= 0) {
        cart.splice(i, 1);
      }
      break;
    }
    i = i + 1;
  }

  saveCart(cart);
  renderCart(cart);
}
// clear cart
function clearCart() {
  localStorage.removeItem(CART_KEY);
  renderCart([]);
}
// load cart
function loadCartFromLocalStorage() {
  const cart = getCart();
  renderCart(cart);
}
// img cart preview
function getProductImageByName(productName) {
  if (productName === "30” Waterwave frontal Unit") {
    return "img/wig1.jpeg";
  }
  if (productName === "20” Straight Peruvian") {
    return "img/wig2.jpeg";
  }
  if (productName === "24” Luxe Frontal Unit") {
    return "img/wig3.jpg";
  }
  if (productName === "26” Vietnamese Curly frontal Unit") {
    return "img/wig4.jpg";
  }
}

// cart items UI
function renderCart(cart) {
  const cartList = document.getElementById("cartList");
  const cartStatus = document.getElementById("cartStatus");

  cartList.innerHTML = "";

  if (cart.length === 0) {
    cartStatus.textContent = "Your cart is empty.";
    document.getElementById("cartTotal").textContent = formatMoney(0);
    return;
  }

  cartStatus.textContent = "Items in your cart:";

  let i = 0;
  while (i < cart.length) {
    const item = cart[i];

    const li = document.createElement("li");
    li.className = "cart-item";

    //left side text
    const left = document.createElement("div");
    left.className = "cart-left";
    const img = document.createElement("img");
    img.className = "cart-img";
    img.alt = item.name;
    img.src = getProductImageByName(item.name);

    const textWrap = document.createElement("div");
    textWrap.className = "cart-text";

    const title = document.createElement("p");
    title.className = "cart-title";
    title.textContent = item.name;

    var detail = document.createElement("p");
    detail.className = "muted";
    detail.textContent =
      "Price: " +
      formatMoney(item.price) +
      " | Subtotal: " +
      formatMoney(item.price * item.quantity);

    textWrap.appendChild(title);
    textWrap.appendChild(detail);

    left.appendChild(img);
    left.appendChild(textWrap);

    //right side buttons
    const right = document.createElement("div");
    right.className = "cart-item-controls";

    const minusBtn = document.createElement("button");
    minusBtn.type = "button";
    minusBtn.textContent = "-";
    minusBtn.addEventListener("click", createQtyHandler(item.name, -1));

    const qty = document.createElement("span");
    qty.className = "qty";
    qty.textContent = String(item.quantity);

    const plusBtn = document.createElement("button");
    plusBtn.type = "button";
    plusBtn.textContent = "+";
    plusBtn.addEventListener("click", createQtyHandler(item.name, 1));

    right.appendChild(minusBtn);
    right.appendChild(qty);
    right.appendChild(plusBtn);

    li.appendChild(left);
    li.appendChild(right);

    cartList.appendChild(li);

    i = i + 1;
  }

  updateTotalsUI();
}

//cart total
function createQtyHandler(name, delta) {
  return function () {
    changeQuantity(name, delta);
  };
}
function updateTotalsUI() {
  const cart = getCart();
  let total = 0;
  let i = 0;

  while (i < cart.length) {
    total = total + cart[i].price * cart[i].quantity;
    i = i + 1;
  }

  document.getElementById("cartTotal").textContent = formatMoney(total);
}

// sessionStorage: font preference
function loadAndApplyFontPreference() {
  const font = sessionStorage.getItem(FONT_KEY);

  if (font !== null && font !== "") {
    applyFont(font);

    const fontSelect = document.getElementById("fontSelect");
    fontSelect.value = font;
  }
}

function applyFont(fontValue) {
  document.body.style.fontFamily = fontValue;
}

// Cookies: username + currency
// set cookies
function setCookie(key, value, days) {
  const date = new Date();
  const ms = days * 24 * 60 * 60 * 1000;
  date.setTime(date.getTime() + ms);

  const expires = "expires=" + date.toUTCString();
  document.cookie =
    key + "=" + encodeURIComponent(value) + "; " + expires + "; path=/";
}
// get cookies
function getCookie(key) {
  const name = key + "=";
  const decoded = decodeURIComponent(document.cookie);
  const cookieParts = decoded.split(";");
  let i = 0;

  while (i < cookieParts.length) {
    let currentParts = cookieParts[i];
    while (currentParts.charAt(0) === " ") {
      currentParts = currentParts.substring(1);
    }
    if (currentParts.indexOf(name) === 0) {
      return currentParts.substring(name.length, currentParts.length);
    }
    i = i + 1;
  }

  return "";
}
//delete cookies
function deleteCookie(key) {
  document.cookie = key + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
}
// Greet user
function greetUserFromCookie() {
  const greeting = document.getElementById("greeting");
  const username = getCookie(USERNAME_COOKIE_KEY);

  if (username !== null && username !== "") {
    greeting.textContent = "Welcome back, " + username + "!";
  } else {
    greeting.textContent = "Welcome to Adequate hair studio!";
  }
}
// Currency preference
function loadCurrencyFromCookieToUI() {
  const currency = getCookie(CURRENCY_COOKIE_KEY);
  if (currency !== null && currency !== "") {
    const select = document.getElementById("currencySelect");
    select.value = currency;
    updateTotalsUI();
  }
}

function formatMoney(amount) {
  let currency = getCookie(CURRENCY_COOKIE_KEY);
  if (currency === null || currency === "") {
    currency = "ZAR";
  }

  const value = Number(amount);
  const fixed = value.toFixed(2);

  return currency + " " + fixed;
}

// Cookie consent banner
function hasCookieConsent() {
  let value = localStorage.getItem(COOKIE_CONSENT_KEY);
  if (value === "true") {
    return true;
  }
  return false;
}

function saveCookieConsent() {
  localStorage.setItem(COOKIE_CONSENT_KEY, "true");
}

function setupCookieConsentBanner() {
  const banner = document.getElementById("cookie-consent");
  const btn = document.getElementById("acceptCookiesBtn");

  if (hasCookieConsent() === false) {
    banner.style.display = "flex";
  }

  btn.addEventListener("click", function () {
    saveCookieConsent();
    banner.style.display = "none";
  });
}

// Cache (service worker)
function registerServiceWorker() {
  const indicator = document.getElementById("cacheIndicator");

  if (!("serviceWorker" in navigator)) {
    indicator.textContent =
      "Cache status: Service Worker not supported in this browser.";
    return;
  }

  navigator.serviceWorker
    .register("./sw.js")
    .then(function () {
      indicator.textContent = "Cache status: Service Worker registered.";
    })
    .catch(function () {
      indicator.textContent =
        "Cache status: Service Worker registration failed.";
    });
}

// Reset Preferences
function resetPreferences() {
  // Clear cart (localStorage)
  localStorage.removeItem(CART_KEY);

  // Clear consent state (localStorage)
  localStorage.removeItem(COOKIE_CONSENT_KEY);

  // Clear session font (sessionStorage)
  sessionStorage.removeItem(FONT_KEY);
  document.body.style.fontFamily = "Arial, sans-serif";
  document.getElementById("fontSelect").value = "Arial, sans-serif";

  // Delete cookies (username + currency)
  deleteCookie(USERNAME_COOKIE_KEY);
  deleteCookie(CURRENCY_COOKIE_KEY);

  // Reset UI
  document.getElementById("usernameInput").value = "";
  document.getElementById("currencySelect").value = "ZAR";
  greetUserFromCookie();
  renderCart([]);

  // Show consent banner again
  const banner = document.getElementById("cookie-consent");
  banner.style.display = "flex";

  alert("Cart cleared and preferences reset.");
}
