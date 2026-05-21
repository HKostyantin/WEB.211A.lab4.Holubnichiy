document.addEventListener('DOMContentLoaded', async () => {
    try {
        await initAuth();
    } catch (err) {
        console.error('initAuth failed:', err);
    }
    initAdmin();

    document.querySelectorAll('.toggle-pass').forEach(btn => {
        btn.addEventListener('click', () => {
            const input = document.getElementById(btn.dataset.target);
            if (!input) return;
            const isPass = input.type === 'password';
            input.type = isPass ? 'text' : 'password';
            btn.querySelector('i').className = isPass ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye';
        });
    });

    document.getElementById('cartCheckout')?.addEventListener('click', () => {
        if (!isLoggedIn()) {
            // Закрити кошик і показати повідомлення
            document.getElementById('cartPanel').classList.remove('open');
            document.getElementById('cartOverlay').classList.remove('active');
            showCheckoutAuthWarning();
            return;
        }

        const user = sessionGet();
        if (typeof cart !== 'undefined' && cart.length > 0) {
            const total = cart.reduce((s, e) => s + e.item.price * e.qty, 0);
            createOrder(user.id, cart.map(e => ({ item: { name: e.item.name, price: e.item.price }, qty: e.qty })), total);

            cart.forEach(e => {
                const dbItem = getMenu().find(m => m.name === e.item.name);
                if (dbItem) incrementPopularity(dbItem.id);
            });
        }

        alert('Замовлення оформлено! Дякуємо за покупку.');
        if (typeof cart !== 'undefined') {
            cart.length = 0;
            if (typeof cartRender === 'function') cartRender();
        }
        document.getElementById('cartPanel').classList.remove('open');
        document.getElementById('cartOverlay').classList.remove('active');

        if (isAdmin()) renderAdminTable();
    });
});

function showCheckoutAuthWarning() {
    let warn = document.getElementById('checkoutAuthWarn');
    if (!warn) {
        warn = document.createElement('div');
        warn.id = 'checkoutAuthWarn';
        warn.className = 'checkout-warn';
        warn.innerHTML = `
            <div class="checkout-warn-inner">
                <i class="fa-solid fa-triangle-exclamation"></i>
                <span>Для оформлення замовлення необхідно <strong>увійти або зареєструватись</strong></span>
                <button onclick="document.getElementById('authModal').classList.add('active'); this.closest('#checkoutAuthWarn').remove();">
                    <i class="fa-solid fa-right-to-bracket"></i> Увійти
                </button>
                <button class="warn-close" onclick="this.closest('#checkoutAuthWarn').remove();">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            </div>`;
        document.body.appendChild(warn);
    }
    warn.style.display = 'flex';
    setTimeout(() => { if (warn.parentNode) warn.remove(); }, 6000);
}
