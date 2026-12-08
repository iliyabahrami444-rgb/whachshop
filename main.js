/*
  SOBHANWHACH - Frontend starter
  Product list intentionally starts empty.
  Products will be loaded from Supabase after database setup.
*/

const state = {
  products: [],
  cart: []
};

const money = value => new Intl.NumberFormat("fa-IR").format(value || 0) + " تومان";
const digits = value => new Intl.NumberFormat("fa-IR").format(value || 0);

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2600);
}

function renderProducts(products = state.products) {
  const grid = document.getElementById("productGrid");
  const empty = document.getElementById("emptyProducts");
  const count = document.getElementById("productCount");
  if (!grid) return;

  // No sample products are inserted. Empty state remains until database products arrive.
  grid.replaceChildren();
  if (count) count.textContent = `${digits(products.length)} محصول`;
  if (empty) empty.hidden = products.length > 0;

  products.forEach(product => {
    const card = document.createElement("article");
    card.className = "product-card";

    const imageWrap = document.createElement("div");
    imageWrap.className = "product-image";
    const image = document.createElement("img");
    image.src = product.image_url || "";
    image.alt = product.name || "ساعت";
    image.loading = "lazy";
    imageWrap.append(image);

    const details = document.createElement("div");
    details.className = "product-details";

    const brand = document.createElement("span");
    brand.className = "product-brand";
    brand.textContent = product.brand || "";

    const title = document.createElement("h3");
    title.textContent = product.name || "محصول بدون نام";

    const price = document.createElement("div");
    price.className = "product-price";
    price.textContent = money(product.price);

    const add = document.createElement("button");
    add.className = "add-cart";
    add.type = "button";
    add.textContent = "افزودن به سبد خرید +";
    add.addEventListener("click", () => addToCart(product));

    details.append(brand, title, price, add);
    card.append(imageWrap, details);
    grid.append(card);
  });
}

function readCart() {
  try {
    const data = JSON.parse(localStorage.getItem("sobhanwhach_cart") || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function persistCart() {
  localStorage.setItem("sobhanwhach_cart", JSON.stringify(state.cart));
  updateCart();
}

function addToCart(product) {
  // A product can only be added after it is loaded from a real data source.
  if (!product || !product.id) return;
  const found = state.cart.find(item => String(item.id) === String(product.id));
  if (found) found.quantity += 1;
  else state.cart.push({
    id: product.id,
    name: product.name,
    price: Number(product.price) || 0,
    image_url: product.image_url || "",
    quantity: 1
  });
  persistCart();
  showToast("محصول به سبد خرید اضافه شد.");
}

function updateCart() {
  const count = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  const countNode = document.getElementById("cartCount");
  const totalNode = document.getElementById("cartTotal");
  const itemsNode = document.getElementById("cartItems");
  if (countNode) countNode.textContent = digits(count);

  const total = state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  if (totalNode) totalNode.textContent = money(total);

  if (itemsNode) {
    itemsNode.replaceChildren();
    if (!state.cart.length) {
      const empty = document.createElement("p");
      empty.className = "cart-empty";
      empty.textContent = "سبد خرید شما فعلاً خالی است.";
      itemsNode.append(empty);
    } else {
      state.cart.forEach(item => {
        const row = document.createElement("div");
        row.className = "cart-row";
        const title = document.createElement("span");
        title.textContent = `${item.name} × ${digits(item.quantity)}`;
        const price = document.createElement("strong");
        price.textContent = money(item.price * item.quantity);
        row.append(title, price);
        itemsNode.append(row);
      });
    }
  }
}

function setupNavigation() {
  const toggle = document.getElementById("menuToggle");
  const nav = document.getElementById("navigation");
  toggle?.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    nav.classList.remove("open");
    toggle?.setAttribute("aria-expanded", "false");
  }));
}

function setupSearch() {
  const panel = document.getElementById("searchPanel");
  const input = document.getElementById("searchInput");
  document.getElementById("searchToggle")?.addEventListener("click", () => {
    panel?.classList.toggle("active");
    if (panel?.classList.contains("active")) input?.focus();
  });

  const runSearch = () => {
    const query = (input?.value || "").trim().toLocaleLowerCase("fa");
    const results = state.products.filter(product =>
      `${product.name || ""} ${product.brand || ""}`.toLocaleLowerCase("fa").includes(query)
    );
    renderProducts(query ? results : state.products);
    document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
  };
  document.getElementById("searchButton")?.addEventListener("click", runSearch);
  input?.addEventListener("keydown", event => {
    if (event.key === "Enter") runSearch();
  });

  const shopSearch = document.getElementById("shopSearch");
  shopSearch?.addEventListener("input", () => {
    const query = shopSearch.value.trim().toLocaleLowerCase("fa");
    renderProducts(state.products.filter(product =>
      `${product.name || ""} ${product.brand || ""}`.toLocaleLowerCase("fa").includes(query)
    ));
  });

  document.getElementById("sortProducts")?.addEventListener("change", event => {
    const products = [...state.products];
    if (event.target.value === "cheap") products.sort((a, b) => a.price - b.price);
    if (event.target.value === "expensive") products.sort((a, b) => b.price - a.price);
    if (event.target.value === "newest") products.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
    renderProducts(products);
  });
}

function setupCartDrawer() {
  const drawer = document.getElementById("cartDrawer");
  const backdrop = document.getElementById("drawerBackdrop");
  const open = () => {
    drawer?.classList.add("open");
    backdrop?.classList.add("show");
    drawer?.setAttribute("aria-hidden", "false");
  };
  const close = () => {
    drawer?.classList.remove("open");
    backdrop?.classList.remove("show");
    drawer?.setAttribute("aria-hidden", "true");
  };
  document.getElementById("cartToggle")?.addEventListener("click", open);
  document.getElementById("closeCart")?.addEventListener("click", close);
  backdrop?.addEventListener("click", close);
  document.querySelector(".checkout-placeholder")?.addEventListener("click", () => {
    showToast("ثبت سفارش پس از اتصال امن دیتابیس فعال می‌شود.");
  });
}

function setupNewsletter() {
  document.getElementById("newsletterForm")?.addEventListener("submit", event => {
    event.preventDefault();
    showToast("عضویت خبرنامه پس از اتصال سرویس فعال می‌شود.");
    event.target.reset();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  state.cart = readCart();
  setupNavigation();
  setupSearch();
  setupCartDrawer();
  setupNewsletter();
  renderProducts();
  updateCart();
});
