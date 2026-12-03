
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

const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxy10UQF565cU1FmHumHiPk58H9c8U0x5uQr5TuwPq_167jU9upnXPfhO4aY2Sdlha9mQ/exec";

const sizes = ["S","M","L","XL","XXL"];
let cart = [];
let isSubmitting = false;

const money = n => "₱" + n.toLocaleString("en-PH");
const hasSizes = p =>
  p.category.includes("T-shirt") || p.category === "Hoodies";

const grid = document.getElementById("productGrid");
const cartItems = document.getElementById("cartItems");
const cartBottom = document.querySelector(".cart-bottom");
const checkoutSection = document.getElementById("checkoutFormSection");
const checkoutForm = document.getElementById("checkoutForm");

function renderProducts(category = "All") {
  grid.innerHTML = "";

  products
    .filter(p => category === "All" || p.category === category)
    .forEach(p => {
      const card = document.createElement("article");
      card.className = "product-card";

      const sizeSelector = hasSizes(p)
        ? `<label class="size-label">SELECT SIZE
            <select class="size-select" data-size-for="${p.id}">
              <option value="">Choose size</option>
              ${sizes.map(s => `<option value="${s}">${s}</option>`).join("")}
            </select>
          </label>`
        : "";

      card.innerHTML = `
        <div class="product-image">
          <div class="product-symbol">${p.tag}<small>${p.sub}</small></div>
        </div>
        <div class="product-meta">
          <div><h3>${p.name}</h3><p>${p.category}</p></div>
          <span class="price">${money(p.price)}</span>
        </div>
        ${sizeSelector}
        <button class="add-button" data-id="${p.id}">ADD TO BAG +</button>
      `;

      grid.appendChild(card);
    });
}

document.getElementById("filters").addEventListener("click", e => {
  if (!e.target.matches(".filter")) return;

  document.querySelectorAll(".filter")
    .forEach(b => b.classList.remove("active"));

  e.target.classList.add("active");
  renderProducts(e.target.dataset.category);
});

grid.addEventListener("click", e => {
  const button = e.target.closest(".add-button");
  if (!button) return;

  const id = Number(button.dataset.id);
  const product = products.find(p => p.id === id);
  if (!product) return;

  let selectedSize = "";

  if (hasSizes(product)) {
    const selector = grid.querySelector(`[data-size-for="${id}"]`);
    selectedSize = selector.value;

    if (!selectedSize) {
      alert("Please select a size first.");
      selector.focus();
      return;
    }
  }

  const found = cart.find(
    x => x.id === id && x.size === selectedSize
  );

  if (found) {
    found.qty++;
  } else {
    cart.push({id, qty:1, size:selectedSize});
  }

  renderCart();
  openCart();
});

function calculateTotal() {
  return cart.reduce((sum, item) => {
    const product = products.find(p => p.id === item.id);
    return sum + product.price * item.qty;
  }, 0);
}

function renderCart() {
  document.getElementById("cartCount").textContent =
    cart.reduce((sum, item) => sum + item.qty, 0);

  if (!cart.length) {
    cartItems.innerHTML =
      '<p class="empty-cart">Your bag is waiting for something meaningful.</p>';
  } else {
    cartItems.innerHTML = cart.map(item => {
      const p = products.find(y => y.id === item.id);
      const sizeText = item.size
        ? `<small>Size: ${item.size}</small>`
        : "";

      return `
        <div class="cart-line">
          <div>
            <strong>${p.name}</strong>
            ${sizeText}
            <small>${money(p.price)} each</small>
          </div>
          <div class="qty-controls">
            <button data-action="minus" data-id="${p.id}" data-size="${item.size}">−</button>
            <span>${item.qty}</span>
            <button data-action="plus" data-id="${p.id}" data-size="${item.size}">+</button>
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

cartItems.addEventListener("click", e => {
  const button = e.target.closest("button[data-action]");
  if (!button) return;

  const id = Number(button.dataset.id);
  const size = button.dataset.size || "";

  const item = cart.find(x => x.id === id && x.size === size);
  if (!item) return;

  if (button.dataset.action === "plus") item.qty++;
  if (button.dataset.action === "minus") item.qty--;

  cart = cart.filter(x => x.qty > 0);
  renderCart();
});

function openCart() {
  document.getElementById("cartDrawer").classList.add("open");
  document.getElementById("cartOverlay").classList.add("open");
}

function closeCart() {
  document.getElementById("cartDrawer").classList.remove("open");
  document.getElementById("cartOverlay").classList.remove("open");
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
  .addEventListener("click", openCart);

document.getElementById("closeCart")
  .addEventListener("click", closeCart);

document.getElementById("cartOverlay")
  .addEventListener("click", closeCart);

document.getElementById("checkoutButton")
  .addEventListener("click", showCheckout);

document.getElementById("backToBag")
  .addEventListener("click", backToBag);

// Copy order summary
document.getElementById("copyOrder")
  .addEventListener("click", async () => {
    const feedback = document.getElementById("copyFeedback");

    if (!cart.length) {
      feedback.textContent = "Add an item to your bag first.";
      return;
    }

    const lines = cart.map(item => {
      const p = products.find(y => y.id === item.id);
      const size = item.size ? ` | Size: ${item.size}` : "";
      return `${p.name}${size} x ${item.qty} — ${money(p.price * item.qty)}`;
    });

    const summary = `SELAH FAITH ORDER
${lines.join("\n")}
Subtotal: ${money(calculateTotal())}`;

    try {
      await navigator.clipboard.writeText(summary);
      feedback.textContent = "Order summary copied!";
    } catch {
      feedback.textContent = "Copy unavailable. Please try again on a secure website.";
    }
  });

// Submit checkout
checkoutForm.addEventListener("submit", async e => {
  e.preventDefault();

  if (isSubmitting) return;

  const feedback = document.getElementById("checkoutFeedback");
  const button = document.getElementById("placeOrderButton");

  if (!cart.length) {
    feedback.textContent = "Your bag is empty.";
    return;
  }

  if (!checkoutForm.reportValidity()) return;

  const name = document.getElementById("customerName").value.trim();
  const email = document.getElementById("customerEmail").value.trim();
  const phone = document.getElementById("customerPhone").value.trim();
  const address = document.getElementById("customerAddress").value.trim();
  const payment = document.getElementById("paymentMethod").value;

  if (!name || !email || !phone || !address || !payment) {
    feedback.textContent = "Please complete all required fields.";
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    feedback.textContent = "Please enter a valid email address.";
    return;
  }

  if (!["GCash", "Bank Transfer"].includes(payment)) {
    feedback.textContent = "Please select a valid payment method.";
    return;
  }

  const payload = {
    name,
    email,
    phone,
    address,
    payment,
    items: cart.map(item => ({
      id: item.id,
      size: item.size,
      qty: item.qty
    }))
  };

  isSubmitting = true;
  button.disabled = true;
  button.textContent = "SENDING ORDER...";
  feedback.textContent = "Please wait while your order request is being sent.";

  try {
    const body = new URLSearchParams();
    body.append("payload", JSON.stringify(payload));

    // no-cors prevents the browser from blocking the
    // cross-origin request. The response cannot be read.
    await fetch(GOOGLE_SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      body: body
    });

    feedback.textContent =
      "Your order request has been sent. Please wait for Selah Faith to confirm your order and payment details through your contact information. Keep your order details until confirmation.";

    button.textContent = "ORDER REQUEST SENT";

    // Keep the cart intact until the order is verified.
  } catch (error) {
    console.error("Order submission error:", error);

    feedback.textContent =
      "We could not send your order request. Please check your internet connection and try again. If you are unsure whether it was submitted, contact Selah Faith before retrying.";
    
    button.disabled = false;
    button.textContent = "TRY AGAIN";
  } finally {
    isSubmitting = false;
  }
});

// Mobile navigation
document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("mainNav").classList.toggle("open");
});

document.querySelectorAll("#mainNav a").forEach(a => {
  a.addEventListener("click", () => {
    document.getElementById("mainNav").classList.remove("open");
  });
});

document.getElementById("year").textContent =
  new Date().getFullYear();

renderProducts();
renderCart();
