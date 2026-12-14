// ==========================================
// SELAH FAITH - ONLINE STORE
// Product catalog, shopping cart, checkout
// + private Prayer Request
// + customer Reviews
// ==========================================

const products = [
  {id:1,name:"Yahweh Signature Tee",category:"Christian T-shirts",price:650,tag:"יהוה",sub:"YAHWEH"},
  {id:2,name:"None Beside Him Tee",category:"Christian T-shirts",price:680,tag:"NONE",sub:"BESIDE HIM · ISAIAH 44:24"},
  {id:3,name:"Faith Over Fear Oversized",category:"Oversized T-shirts",price:780,tag:"FAITH",sub:"OVER FEAR"},
  {id:4,name:"Selah Everyday Hoodie",category:"Hoodies",price:1250,tag:"SELAH",sub:"PAUSE & REFLECT"},
  {id:5,name:"Walk by Faith Cap",category:"Caps",price:450,tag:"FAITH",sub:"2 CORINTHIANS 5:7"},
  {id:6,name:"His Love Tote Bag",category:"Tote Bags",price:380,tag:"HIS LOVE",sub:"NEVER FAILS"},
  {id:7,name:"Scripture Bookmark Set",category:"Accessories",price:180,tag:"BE STILL",sub:"PSALM 46:10"},
  {id:8,name:"Grace Upon Grace Tee",category:"Christian T-shirts",price:650,tag:"GRACE",sub:"UPON GRACE"}
];

// Keep your existing Google Apps Script Web App URL.
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwmM6H-LOeAlH_chAHkbciYlu6qSQsqJrWZSmZTgHSklyJuqzjedNFNG8XkuyjW42I6mg/exec";

const sizes = ["S", "M", "L", "XL", "XXL"];

let cart = [];
let isSubmitting = false;
let isPrayerSubmitting = false;
let isReviewSubmitting = false;

const money = n => "₱" + n.toLocaleString("en-PH");

const hasSizes = p =>
  p.category.includes("T-shirt") || p.category === "Hoodies";

const grid = document.getElementById("productGrid");
const cartItems = document.getElementById("cartItems");
const cartBottom = document.querySelector(".cart-bottom");
const checkoutSection = document.getElementById("checkoutFormSection");
const checkoutForm = document.getElementById("checkoutForm");
const prayerForm = document.getElementById("prayerRequestForm");

// ==========================================
// PRODUCT SIZE
// ==========================================

function getSelectedSize(product) {
  if (!hasSizes(product)) return "";

  const selector = grid.querySelector(
    `[data-size-for="${product.id}"]`
  );

  const selectedSize = selector ? selector.value : "";

  if (!selectedSize) {
    alert("Please select a size first.");

    if (selector) selector.focus();

    return null;
  }

  return selectedSize;
}

// ==========================================
// ADD PRODUCT TO CART
// ==========================================

function addItemToCart(product, selectedSize) {
  const found = cart.find(
    item =>
      item.id === product.id &&
      item.size === selectedSize
  );

  if (found) {
    found.qty++;
  } else {
    cart.push({
      id: product.id,
      qty: 1,
      size: selectedSize
    });
  }

  renderCart();
}

// ==========================================
// DISPLAY PRODUCTS
// ==========================================

function renderProducts(category = "All") {
  grid.innerHTML = "";

  products
    .filter(p =>
      category === "All" || p.category === category
    )
    .forEach(p => {
      const card = document.createElement("article");
      card.className = "product-card";

      const sizeSelector = hasSizes(p)
        ? `<label class="size-label">SELECT SIZE
            <select class="size-select" data-size-for="${p.id}">
              <option value="">Choose size</option>
              ${sizes.map(s =>
                `<option value="${s}">${s}</option>`
              ).join("")}
            </select>
          </label>`
        : "";

      card.innerHTML = `
        <div class="product-image">
          <div class="product-symbol">
            ${p.tag}
            <small>${p.sub}</small>
          </div>
        </div>

        <div class="product-meta">
          <div>
            <h3>${p.name}</h3>
            <p>${p.category}</p>
          </div>
          <span class="price">${money(p.price)}</span>
        </div>

        ${sizeSelector}

        <div class="product-actions">
          <button
            class="add-button"
            data-action="add"
            data-id="${p.id}"
            type="button">
            ADD TO CART
          </button>

          <button
            class="buy-now-button"
            data-action="buy"
            data-id="${p.id}"
            type="button">
            BUY NOW
          </button>
        </div>
      `;

      grid.appendChild(card);
    });
}

// ==========================================
// PRODUCT FILTERS
// ==========================================

document.getElementById("filters").addEventListener("click", e => {
  if (!e.target.matches(".filter")) return;

  document.querySelectorAll(".filter").forEach(button => {
    button.classList.remove("active");
  });

  e.target.classList.add("active");

  renderProducts(e.target.dataset.category);
});

// ==========================================
// ADD TO CART / BUY NOW
// ==========================================

grid.addEventListener("click", e => {
  const button = e.target.closest("button[data-action]");

  if (!button) return;

  const id = Number(button.dataset.id);
  const product = products.find(p => p.id === id);

  if (!product) return;

  const selectedSize = getSelectedSize(product);

  if (selectedSize === null) return;

  if (button.dataset.action === "add") {
    addItemToCart(product, selectedSize);
    openCart();
    return;
  }

  if (button.dataset.action === "buy") {
    cart = [{
      id: product.id,
      qty: 1,
      size: selectedSize
    }];

    renderCart();
    openCart();
    showCheckout();
  }
});

// ==========================================
// CALCULATE TOTAL
// ==========================================

function calculateTotal() {
  return cart.reduce((sum, item) => {
    const product = products.find(p => p.id === item.id);

    return sum + (
      product ? product.price * item.qty : 0
    );
  }, 0);
}

// ==========================================
// DISPLAY CART
// ==========================================

function renderCart() {
  document.getElementById("cartCount").textContent =
    cart.reduce((sum, item) => sum + item.qty, 0);

  if (!cart.length) {
    cartItems.innerHTML =
      '<p class="empty-cart">Your bag is waiting for something meaningful.</p>';

  } else {
    cartItems.innerHTML = cart.map(item => {
      const product = products.find(p => p.id === item.id);

      if (!product) return "";

      const sizeText = item.size
        ? `<small>Size: ${item.size}</small>`
        : "";

      return `
        <div class="cart-line">
          <div>
            <strong>${product.name}</strong>
            ${sizeText}
            <small>${money(product.price)} each</small>
          </div>

          <div class="qty-controls">
            <button
              type="button"
              data-action="minus"
              data-id="${product.id}"
              data-size="${item.size}"
              aria-label="Decrease quantity">
              −
            </button>

            <span>${item.qty}</span>

            <button
              type="button"
              data-action="plus"
              data-id="${product.id}"
              data-size="${item.size}"
              aria-label="Increase quantity">
              +
            </button>
          </div>
        </div>
      `;
    }).join("");
  }

  document.getElementById("cartTotal").textContent =
    money(calculateTotal());

  document.getElementById("checkoutTotal").textContent =
    "Order Total: " + money(calculateTotal());
}

// ==========================================
// CART QUANTITY CONTROLS
// ==========================================

cartItems.addEventListener("click", e => {
  const button = e.target.closest("button[data-action]");

  if (!button) return;

  const id = Number(button.dataset.id);
  const size = button.dataset.size || "";

  const item = cart.find(
    x => x.id === id && x.size === size
  );

  if (!item) return;

  if (button.dataset.action === "plus") {
    item.qty++;
  }

  if (button.dataset.action === "minus") {
    item.qty--;
  }

  cart = cart.filter(x => x.qty > 0);

  renderCart();
});

// ==========================================
// OPEN / CLOSE CART
// ==========================================

function openCart() {
  document.getElementById("cartDrawer")
    .classList.add("open");

  document.getElementById("cartOverlay")
    .classList.add("open");
}

function closeCart() {
  document.getElementById("cartDrawer")
    .classList.remove("open");

  document.getElementById("cartOverlay")
    .classList.remove("open");
}

function showCheckout() {
  if (!cart.length) {
    alert("Please add an item to your bag first.");
    return;
  }

  cartItems.hidden = true;
  cartBottom.hidden = true;
  checkoutSection.hidden = false;

  renderCart();
}

function backToBag() {
  checkoutSection.hidden = true;
  cartItems.hidden = false;
  cartBottom.hidden = false;

  document.getElementById("checkoutFeedback").textContent = "";
}

document.getElementById("cartButton")
  .addEventListener("click", () => {
    checkoutSection.hidden = true;
    cartItems.hidden = false;
    cartBottom.hidden = false;

    openCart();
  });

document.getElementById("closeCart")
  .addEventListener("click", closeCart);

document.getElementById("cartOverlay")
  .addEventListener("click", closeCart);

document.getElementById("checkoutButton")
  .addEventListener("click", showCheckout);

document.getElementById("backToBag")
  .addEventListener("click", backToBag);

// ==========================================
// COPY ORDER SUMMARY
// ==========================================

document.getElementById("copyOrder")
  .addEventListener("click", async () => {
    const feedback =
      document.getElementById("copyFeedback");

    if (!cart.length) {
      feedback.textContent =
        "Add an item to your bag first.";
      return;
    }

    const lines = cart.map(item => {
      const product = products.find(p => p.id === item.id);

      const size = item.size
        ? ` | Size: ${item.size}`
        : "";

      return `${product.name}${size} x ${item.qty} — ${money(product.price * item.qty)}`;
    });

    const summary = `SELAH FAITH ORDER
${lines.join("\n")}
Subtotal: ${money(calculateTotal())}`;

    try {
      await navigator.clipboard.writeText(summary);

      feedback.textContent = "Order summary copied!";

    } catch {
      feedback.textContent =
        "Copy unavailable. Please try again on a secure website.";
    }
  });

// ==========================================
// SUBMIT CUSTOMER ORDER TO GOOGLE SHEETS
// ==========================================

checkoutForm.addEventListener("submit", async e => {
  e.preventDefault();

  if (isSubmitting) return;

  const feedback =
    document.getElementById("checkoutFeedback");

  const button =
    document.getElementById("placeOrderButton");

  if (!cart.length) {
    feedback.textContent = "Your bag is empty.";
    return;
  }

  if (!checkoutForm.reportValidity()) return;

  const name =
    document.getElementById("customerName").value.trim();

  const email =
    document.getElementById("customerEmail").value.trim();

  const phone =
    document.getElementById("customerPhone").value.trim();

  const address =
    document.getElementById("customerAddress").value.trim();

  const payment =
    document.getElementById("paymentMethod").value;

  if (!name || !email || !phone || !address || !payment) {
    feedback.textContent =
      "Please complete all required fields.";
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    feedback.textContent =
      "Please enter a valid email address.";
    return;
  }

  if (!["GCash", "Bank Transfer"].includes(payment)) {
    feedback.textContent =
      "Please select a valid payment method.";
    return;
  }

  const payload = {
    name,
    email,
    phone,
    address,
    payment,
    total: calculateTotal(),

    items: cart.map(item => ({
      id: item.id,
      size: item.size,
      qty: item.qty
    }))
  };

  isSubmitting = true;
  button.disabled = true;
  button.textContent = "SENDING ORDER...";

  feedback.textContent =
    "Submitting your order request. Please wait.";

  try {
    const body = new URLSearchParams();

    body.append("payload", JSON.stringify(payload));

    // no-cors hides the server response.
    // Check Google Sheets and Gmail to confirm receipt.
    await fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      body
    });

    feedback.textContent =
      "Your order request was sent from this page. Please check your email for the order summary, total, and selected payment method. If you do not receive an email, contact yehnnisan@gmail.com before sending payment. Shipping fees and final payment instructions will be confirmed separately.";

    button.textContent = "SUBMISSION SENT";

  } catch (error) {
    console.error("Order submission error:", error);

    feedback.textContent =
      "We could not submit your order. Please check your internet connection and try again. If unsure whether it went through, contact Selah Faith before retrying.";

    button.disabled = false;
    button.textContent = "TRY AGAIN";

  } finally {
    isSubmitting = false;
  }
});

// ==========================================
// SUBMIT PRIVATE PRAYER REQUEST
// ==========================================

if (prayerForm) {
  prayerForm.addEventListener("submit", async e => {
    e.preventDefault();

    if (isPrayerSubmitting) return;

    if (!prayerForm.reportValidity()) return;

    const feedback =
      document.getElementById("prayerFeedback");

    const button =
      document.getElementById("prayerSubmitButton");

    const name =
      document.getElementById("prayerName").value.trim();

    const email =
      document.getElementById("prayerEmail").value.trim();

    const request =
      document.getElementById("prayerMessage").value.trim();

    const website =
      document.getElementById("prayerWebsite").value.trim();

    if (!request) {
      feedback.textContent =
        "Please write your prayer request before submitting.";
      return;
    }

    if (
      email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      feedback.textContent =
        "Please enter a valid email address, or leave it blank.";
      return;
    }

    const payload = {
      type: "prayer_request",
      name,
      email,
      request,
      confidential: true,
      website
    };

    isPrayerSubmitting = true;
    button.disabled = true;
    button.textContent = "SENDING REQUEST...";

    feedback.textContent =
      "Sending your prayer request. Please wait.";

    try {
      const body = new URLSearchParams();

      body.append("payload", JSON.stringify(payload));

      await fetch(GOOGLE_SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        body
      });

      feedback.textContent =
        "Thank you for sharing your prayer request. Your submission has been sent from this page. The prayer request is intended for the Selah Faith prayer team and should remain private. If you experience any issue, please contact us.";

      prayerForm.reset();

      button.textContent = "REQUEST SENT";

    } catch (error) {
      console.error(
        "Prayer request submission error:",
        error
      );

      feedback.textContent =
        "We could not send your request. Please check your internet connection and try again.";

      button.textContent = "TRY AGAIN";

    } finally {
      isPrayerSubmitting = false;
      button.disabled = false;
    }
  });
}

// ==========================================
// CUSTOMER REVIEWS
// ==========================================

const reviewForm =
  document.getElementById("customerReviewForm");

const reviewProductSelect =
  document.getElementById("reviewProduct");

const reviewList =
  document.getElementById("reviewList");

// Populate product dropdown.
if (reviewProductSelect) {
  products.forEach(product => {
    const option = document.createElement("option");

    option.value = product.name;
    option.textContent = product.name;

    reviewProductSelect.appendChild(option);
  });
}

// ==========================================
// DISPLAY APPROVED REVIEWS
// ==========================================

function renderApprovedReviews(reviews) {
  if (!reviewList) return;

  reviewList.innerHTML = "";

  if (!Array.isArray(reviews) || reviews.length === 0) {
    const empty = document.createElement("p");

    empty.className = "reviews-empty";

    empty.textContent =
      "No approved customer reviews yet. Your feedback could be the first!";

    reviewList.appendChild(empty);

    reviewList.setAttribute("aria-busy", "false");

    return;
  }

  reviews.forEach(review => {
    const card = document.createElement("article");

    card.className = "review-card";

    const top = document.createElement("div");

    top.className = "review-card-top";

    const customer = document.createElement("h4");

    customer.textContent =
      String(review.name || "Verified Customer");

    const stars = document.createElement("span");

    stars.className = "review-card-stars";

    const rating = Math.min(
      5,
      Math.max(0, Number(review.rating) || 0)
    );

    stars.textContent =
      "★".repeat(rating) +
      "☆".repeat(5 - rating);

    stars.setAttribute(
      "aria-label",
      rating + " out of 5 stars"
    );

    top.appendChild(customer);
    top.appendChild(stars);

    const product = document.createElement("p");

    product.className = "review-card-product";

    product.textContent =
      String(review.product || "Selah Faith product");

    const message = document.createElement("p");

    message.className = "review-card-message";

    message.textContent = String(review.review || "");

    const date = document.createElement("small");

    date.className = "review-card-date";

    date.textContent = String(review.date || "");

    card.appendChild(top);
    card.appendChild(product);
    card.appendChild(message);
    card.appendChild(date);

    reviewList.appendChild(card);
  });

  reviewList.setAttribute("aria-busy", "false");
}

// ==========================================
// LOAD REVIEWS FROM GOOGLE APPS SCRIPT
// ==========================================

function loadApprovedReviews() {
  if (!reviewList) return;

  const loader = document.createElement("script");

  loader.id = "selahReviewsLoader";

  loader.src =
    GOOGLE_SCRIPT_URL +
    "?action=public_reviews&callback=selahReviewsCallback&_=" +
    Date.now();

  window.selahReviewsCallback = function(data) {
    renderApprovedReviews(
      data && data.success ? data.reviews : []
    );

    if (loader.parentNode) {
      loader.parentNode.removeChild(loader);
    }

    delete window.selahReviewsCallback;
  };

  loader.onerror = () => {
    const message = document.createElement("p");

    message.className = "reviews-empty";

    message.textContent =
      "Customer reviews are temporarily unavailable. Please refresh the page later.";

    reviewList.innerHTML = "";

    reviewList.appendChild(message);

    reviewList.setAttribute("aria-busy", "false");

    if (loader.parentNode) {
      loader.parentNode.removeChild(loader);
    }

    delete window.selahReviewsCallback;
  };

  document.body.appendChild(loader);
}

// ==========================================
// SUBMIT CUSTOMER REVIEW
// ==========================================

if (reviewForm) {
  reviewForm.addEventListener("submit", async e => {
    e.preventDefault();

    if (isReviewSubmitting) return;

    if (!reviewForm.reportValidity()) return;

    const feedback =
      document.getElementById("reviewFeedback");

    const button =
      document.getElementById("reviewSubmitButton");

    const orderNumber =
      document.getElementById("reviewOrderNumber")
        .value.trim().toUpperCase();

    const email =
      document.getElementById("reviewEmail")
        .value.trim();

    const product =
      document.getElementById("reviewProduct").value;

    const ratingInput =
      reviewForm.querySelector(
        'input[name="rating"]:checked'
      );

    const review =
      document.getElementById("reviewMessage")
        .value.trim();

    const website =
      document.getElementById("reviewWebsite")
        .value.trim();

    if (
      !orderNumber ||
      !email ||
      !product ||
      !ratingInput ||
      !review
    ) {
      feedback.textContent =
        "Please complete all required fields and select a star rating.";

      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      feedback.textContent =
        "Please enter a valid checkout email address.";

      return;
    }

    const payload = {
      type: "customer_review",
      orderNumber,
      email,
      product,
      rating: Number(ratingInput.value),
      review,
      website
    };

    isReviewSubmitting = true;

    button.disabled = true;
    button.textContent = "SENDING REVIEW...";

    feedback.textContent =
      "Submitting your review for purchase verification.";

    try {
      const body = new URLSearchParams();

      body.append("payload", JSON.stringify(payload));

      // Apps Script receives the form-encoded POST.
      // no-cors means the browser cannot read the response.
      await fetch(GOOGLE_SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        body
      });

      reviewForm.reset();

      feedback.textContent =
        "Your review submission was sent. It will appear publicly only after your purchase is verified and the review is approved. Orders must be marked Delivered or Completed before a review can be accepted.";

      button.textContent = "REVIEW SUBMITTED";

    } catch (error) {
      console.error(
        "Customer review submission error:",
        error
      );

      feedback.textContent =
        "We could not send your review. Please check your internet connection and try again.";

      button.textContent = "TRY AGAIN";

    } finally {
      isReviewSubmitting = false;
      button.disabled = false;
    }
  });
}

// ==========================================
// MOBILE NAVIGATION
// ==========================================

const menuToggle =
  document.getElementById("menuToggle");

const mainNav =
  document.getElementById("mainNav");

menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");

  menuToggle.setAttribute(
    "aria-expanded",
    String(isOpen)
  );
});

document.querySelectorAll("#mainNav a").forEach(link => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");

    menuToggle.setAttribute(
      "aria-expanded",
      "false"
    );
  });
});

// ==========================================
// CURRENT YEAR & INITIAL DISPLAY
// ==========================================

document.getElementById("year").textContent =
  new Date().getFullYear();

renderProducts();
renderCart();
loadApprovedReviews();
