
function renderAdminPanel() {
    const panel = document.getElementById('adminPanel');
    if (!panel) return;
    if (!isAdmin()) {
        panel.style.display = 'none';
        return;
    }
    panel.style.display = 'block';
    renderAdminTable();
}

function renderAdminTable() {
    const items = getMenu();
    const tbody = document.getElementById('admin-menu-tbody');
    if (!tbody) return;
    tbody.innerHTML = items.map(item => `
        <tr data-id="${item.id}">
            <td>${item.id}</td>
            <td>${item.name}</td>
            <td>${item.type}</td>
            <td>${item.price} грн</td>
            <td>${item.popularity || 0}</td>
            <td>
                <button class="admin-btn edit-btn" onclick="openEditModal(${item.id})">
                    <i class="fa-solid fa-pen"></i>
                </button>
                <button class="admin-btn delete-btn" onclick="confirmDeleteItem(${item.id})">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </td>
        </tr>`).join('');
}

function openAddModal() {
    document.getElementById('adminItemForm').reset();
    document.getElementById('admin-item-id').value = '';
    document.getElementById('adminModalTitle').textContent = 'Додати страву';
    document.getElementById('adminItemModal').classList.add('active');
}

function openEditModal(id) {
    const item = getMenuById(id);
    if (!item) return;
    document.getElementById('admin-item-id').value = item.id;
    document.getElementById('admin-item-name').value = item.name;
    document.getElementById('admin-item-type').value = item.type;
    document.getElementById('admin-item-price').value = item.price;
    document.getElementById('admin-item-desc').value = item.description;
    document.getElementById('admin-item-badge').value = item.badge || '';
    document.getElementById('adminModalTitle').textContent = 'Редагувати страву';
    document.getElementById('adminItemModal').classList.add('active');
}

function confirmDeleteItem(id) {
    const item = getMenuById(id);
    if (!item) return;
    if (confirm(`Видалити "${item.name}"?`)) {
        deleteMenuItem(id);
        renderAdminTable();

        if (typeof applyFilter === 'function') applyFilter();
        showAdminMsg('Страву видалено!');
    }
}

function handleAdminItemSave() {
    const id    = document.getElementById('admin-item-id').value;
    const name  = document.getElementById('admin-item-name').value.trim();
    const type  = document.getElementById('admin-item-type').value.trim();
    const price = parseFloat(document.getElementById('admin-item-price').value);
    const desc  = document.getElementById('admin-item-desc').value.trim();
    const badge = document.getElementById('admin-item-badge').value.trim() || null;

    // Валідація
    if (!name || !type || isNaN(price) || price <= 0 || !desc) {
        showAdminMsg('Заповніть всі обов\'язкові поля!', 'error');
        return;
    }

    if (id) {
        // UPDATE
        updateMenuItem(parseInt(id), { name, type, price, description: desc, badge });
        showAdminMsg('Страву оновлено!');
    } else {
        // CREATE
        createMenuItem({ name, type, price, description: desc, badge, img: '../media/1.jpg' });
        showAdminMsg('Страву додано!');
    }

    document.getElementById('adminItemModal').classList.remove('active');
    renderAdminTable();
    if (typeof applyFilter === 'function') applyFilter();
}

function showAdminMsg(text, type = 'success') {
    let msg = document.getElementById('adminMsg');
    if (!msg) return;
    msg.textContent = text;
    msg.className = 'auth-message ' + type;
    msg.style.display = 'block';
    setTimeout(() => { msg.style.display = 'none'; }, 2500);
}

function initAdmin() {
    document.getElementById('btn-add-item')?.addEventListener('click', openAddModal);
    document.getElementById('btn-admin-save')?.addEventListener('click', handleAdminItemSave);
    document.getElementById('closeAdminItemModal')?.addEventListener('click', () => {
        document.getElementById('adminItemModal').classList.remove('active');
    });
    document.getElementById('adminItemModal')?.addEventListener('click', e => {
        if (e.target.id === 'adminItemModal') document.getElementById('adminItemModal').classList.remove('active');
    });
    renderAdminPanel();
}
