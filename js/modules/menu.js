const container       = document.querySelector("#menu-grid");
const moreBtn         = document.querySelector("#moreBtn");
const sortOptions     = document.querySelectorAll(".sort-option");
const sortDrawer      = document.querySelector("#sortDrawer");
const sortDrawerClose = document.querySelector("#sortDrawerClose");
const drawerOverlay   = document.querySelector("#drawerOverlay");
const drawerArrow     = document.querySelector("#drawerArrow");
const applyPriceBtn   = document.querySelector("#apply-price");
const resetPriceBtn   = document.querySelector("#reset-price");
const minPriceInput   = document.querySelector("#min-price");
const maxPriceInput   = document.querySelector("#max-price");
const priceHint       = document.querySelector("#price-hint");

let currentFilter = "Усі";
let currentSort   = "none";
let visibleItems = [];
let minPrice      = null;
let maxPrice      = null;
let filteredItems = [];
let iter          = 0;
const step        = 3;

document.querySelector("#sortDrawerToggle").addEventListener("click", () => {
    sortDrawer.classList.toggle("open");
    drawerOverlay.classList.toggle("active");
    drawerArrow.style.transform =
        sortDrawer.classList.contains("open") ? "rotate(180deg)" : "rotate(0deg)";
});

sortDrawerClose.addEventListener("click", closeDrawer);
drawerOverlay.addEventListener("click", closeDrawer);

function closeDrawer() {
    sortDrawer.classList.remove("open");
    drawerOverlay.classList.remove("active");
    drawerArrow.style.transform = "rotate(0deg)";
}

sortOptions.forEach(btn => btn.addEventListener("click", function () {
    sortOptions.forEach(b => b.classList.remove("active"));
    this.classList.add("active");
    currentSort = this.dataset.sort;
    applyFilter();
}));

function onFilterClick() {
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    this.classList.add("active");
    currentFilter = this.dataset.type;
    applyFilter();
}

applyPriceBtn.addEventListener("click", () => {
    const minVal = parseFloat(minPriceInput.value);
    const maxVal = parseFloat(maxPriceInput.value);

    if (!isNaN(minVal) && !isNaN(maxVal) && minVal > maxVal) {
        priceHint.textContent = "Помилка: «ввід» не може бути більше «до»";
        priceHint.style.color = "#c0392b";
        return;
    }

    minPrice = isNaN(minVal) ? null : minVal;
    maxPrice = isNaN(maxVal) ? null : maxVal;
    priceHint.textContent = "";
    applyFilter();
    closeDrawer();
});

resetPriceBtn.addEventListener("click", () => {
    minPriceInput.value = "";
    maxPriceInput.value = "";
    minPrice = null;
    maxPrice = null;
    priceHint.textContent = "";
    applyFilter();
});

moreBtn.addEventListener("click", loadItems);

function applyFilter() {
    const menuData = (typeof getMenu === 'function') ? getMenu() : menu;
    let items = currentFilter === "Усі"
        ? [...menuData]
        : menuData.filter(item => item.type === currentFilter);

    if (minPrice !== null) items = items.filter(i => i.price >= minPrice);
    if (maxPrice !== null) items = items.filter(i => i.price <= maxPrice);

    if (currentSort === "name") {
        items.sort((a, b) => a.name.localeCompare(b.name, "uk"));
    } else if (currentSort === "price-asc") {
        items.sort((a, b) => a.price - b.price);
    } else if (currentSort === "price-desc") {
        items.sort((a, b) => b.price - a.price);
    }

    filteredItems = items;
    iter = 0;
    visibleItems = [];
    container.innerHTML = "";
    loadItems();
}

function loadItems() {
    const fragment = document.createDocumentFragment();
    let count = 0;
    while (iter < filteredItems.length && count < step) {
        fragment.appendChild(createCard(filteredItems[iter]));
        iter++;
        count++;
    }
    container.appendChild(fragment);
    visibleItems = filteredItems.slice(0, iter);
    //window.updateChart(filteredItems.slice(0, iter))
    moreBtn.style.display = iter >= filteredItems.length ? "none" : "block";

    if (typeof window.applySearchFilter === "function") {
        window.applySearchFilter();
    }
}

function createCard(item) {
    const div = document.createElement("div");
    div.className = "menu-item";

    const imgWrap = document.createElement("div");
    imgWrap.className = "menu-item-img-wrap";

    const img = document.createElement("img");
    img.src = item.img;
    img.alt = item.name;
    img.loading = "lazy";
    imgWrap.appendChild(img);

    if (item.badge) {
        const badge = document.createElement("span");
        badge.className = "menu-item-badge";
        badge.textContent = item.badge;
        imgWrap.appendChild(badge);
    }

    const h3 = document.createElement("h3");
    h3.textContent = item.name;

    const desc = document.createElement("p");
    desc.className = "description";
    desc.textContent = item.description;

    const price = document.createElement("p");
    price.className = "price";
    price.textContent = `Ціна: ${item.price} грн`;

    const addBtn = document.createElement("button");
    addBtn.className = "menu-item-cart-btn";
    addBtn.innerHTML = `<i class="fa-solid fa-cart-plus"></i> В кошик`;
    addBtn.addEventListener("click", () => {
        cartAddItem(item);
        cartOpen();
        addBtn.classList.add("added");
        addBtn.innerHTML = `<i class="fa-solid fa-check"></i> Додано`;
        setTimeout(() => {
            addBtn.classList.remove("added");
            addBtn.innerHTML = `<i class="fa-solid fa-cart-plus"></i> В кошик`;
        }, 1200);
    });

    div.appendChild(imgWrap);
    div.appendChild(h3);
    div.appendChild(desc);
    div.appendChild(price);
    div.appendChild(addBtn);

    return div;
}

function initMenuFilter() {
    const menuData = (typeof getMenu === 'function') ? getMenu() : menu;
    const types = ["Усі", ...new Set(menuData.map(i => i.type))];
    const filterPanel = document.querySelector("#filter-pannel");
    filterPanel.innerHTML = types
        .map(t => `<button class="filter-btn${t === "Усі" ? " active" : ""}" data-type="${t}">${t}</button>`)
        .join("");
    document.querySelectorAll(".filter-btn").forEach(btn => btn.addEventListener("click", onFilterClick));
    applyFilter();
}

if (typeof dbInit === 'function') {
    dbInit().then(initMenuFilter);
} else {
    initMenuFilter();
}



let cart = [];

function cartOpen() {
    document.getElementById("cartPanel").classList.add("open");
    document.getElementById("cartOverlay").classList.add("active");
}
function cartClose() {
    document.getElementById("cartPanel").classList.remove("open");
    document.getElementById("cartOverlay").classList.remove("active");
}

document.getElementById("openCartPanel").addEventListener("click", cartOpen);
document.getElementById("closeCartPanel").addEventListener("click", cartClose);
document.getElementById("cartOverlay").addEventListener("click", cartClose);

function cartAddItem(item) {
    // щоб не повторювалось 
    const existing = cart.find(c => c.item.name === item.name);
    if (existing) {
        existing.qty++;
    } else {
        cart.push({ item, qty: 1 });
    }
    cartRender();
}

function cartRender() {
    const cartItemsEl = document.getElementById("cartItems");
    const cartEmpty   = document.getElementById("cartEmpty");
    const cartFooter  = document.getElementById("cartFooter");
    const cartTotal   = document.getElementById("cartTotal");
    const cartCount   = document.getElementById("cartCount");

    Array.from(cartItemsEl.children).forEach(el => {
        if (el.id !== "cartEmpty") el.remove();
    });

    if (cart.length === 0) {
        cartEmpty.hidden  = false;
        cartFooter.hidden = true;
        cartCount.textContent = "0";
        return;
    }

    cartEmpty.hidden  = true;
    cartFooter.hidden = false;

    let total = 0, totalQty = 0;
    const fragment = document.createDocumentFragment();

    cart.forEach((entry, idx) => {
        const rowTotal = entry.item.price * entry.qty;
        total    += rowTotal;
        totalQty += entry.qty;

        const row = document.createElement("div");
        row.className = "cart-row";
        row.innerHTML = `
            <div class="cart-row-info">
                <span class="cart-row-name">${entry.item.name}</span>
                <span class="cart-row-price">${rowTotal.toFixed(2)} грн</span>
            </div>
            <div class="cart-row-controls">
                <button class="cart-qty-btn" data-idx="${idx}" data-delta="-1" title="Зменшити">−</button>
                <span class="cart-qty-val">${entry.qty}</span>
                <button class="cart-qty-btn" data-idx="${idx}" data-delta="1" title="Збільшити">+</button>
                <button class="cart-qty-btn cart-remove-btn" data-idx="${idx}" data-remove="1" title="Видалити">
                    <i class="fa-solid fa-trash-can"></i>
                </button>
            </div>`;
        fragment.appendChild(row);
    });

    cartItemsEl.appendChild(fragment);
    cartTotal.textContent = `${total.toFixed(2)} грн`;
    cartCount.textContent = String(totalQty);

    cartItemsEl.querySelectorAll(".cart-qty-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const idx = parseInt(btn.dataset.idx);
            if (btn.dataset.remove) {
                cart.splice(idx, 1);
            } else {
                const delta = parseInt(btn.dataset.delta);
                cart[idx].qty += delta;
                if (cart[idx].qty <= 0) cart.splice(idx, 1); 
            }
            cartRender();
        });
    });
}

document.getElementById("cartClear").addEventListener("click", () => {
    cart = [];
    cartRender();
});




const scrollTopBtn = document.getElementById("scrollTopBtn");

window.addEventListener("scroll", () => {
    const y = window.scrollY;
    scrollTopBtn.classList.toggle("visible", y > (window.innerHeight * 2) / 3);
});





function initAdModal() {
    const adModal   = document.getElementById("adModal");
    const adClose   = document.getElementById("adModalClose");
    const adOverlay = document.getElementById("adModalOverlay");
    const adTimer   = document.getElementById("adCloseTimer");
    if (!adModal) return;

    const AD_DELAY   = 7000;
    const CLOSE_DELAY = 5;

    setTimeout(() => {
        adModal.classList.add("visible");
        adOverlay.classList.add("visible");
        document.body.classList.add("ad-blur");

        let seconds = CLOSE_DELAY;
        adClose.disabled = true;
        adTimer.textContent = seconds;

        const countdown = setInterval(() => {
            seconds--;
            adTimer.textContent = seconds;
            if (seconds <= 0) {
                clearInterval(countdown);
                adClose.disabled = false;
                adTimer.textContent = "";
                adClose.title = "Закрити";
            }
        }, 1000);

        function closeAd() {
            adModal.classList.remove("visible");
            adOverlay.classList.remove("visible");
            document.body.classList.remove("ad-blur");
        }

        adClose.addEventListener("click", closeAd);
        adOverlay.addEventListener("click", () => {
            if (!adClose.disabled) closeAd();
        });
    }, AD_DELAY);
}
initAdModal();