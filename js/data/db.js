
const DB_KEY = 'iceberg_db';

async function dbInit() {
    if (!localStorage.getItem(DB_KEY)) {
        try {
            const response = await fetch('../js/data/db.json');
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data = await response.json();
            localStorage.setItem(DB_KEY, JSON.stringify(data));
        } catch (err) {
            console.error('dbInit: не вдалося завантажити db.json', err);
            localStorage.setItem(DB_KEY, JSON.stringify({ users: [], menu: [], offers: [], orders: [] }));
        }
    }
}
function dbRead() {
    return JSON.parse(localStorage.getItem(DB_KEY));
}

function dbWrite(data) {
    localStorage.setItem(DB_KEY, JSON.stringify(data));
}

function getUsers() {
    return dbRead().users;
}

function getUserByEmail(email) {
    return getUsers().find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
}

function createUser(userData) {
    const db = dbRead();
    const id = db.users.length ? Math.max(...db.users.map(u => u.id)) + 1 : 1;
    const user = { id, ...userData, role: 'user', createdAt: new Date().toISOString().split('T')[0] };
    db.users.push(user);
    dbWrite(db);
    return user;
}

function updateUser(id, fields) {
    const db = dbRead();
    const idx = db.users.findIndex(u => u.id === id);
    if (idx === -1) return null;
    db.users[idx] = { ...db.users[idx], ...fields };
    dbWrite(db);
    return db.users[idx];
}

function getMenu() {
    return dbRead().menu;
}

function getMenuById(id) {
    return getMenu().find(m => m.id === id) || null;
}

function createMenuItem(item) {
    const db = dbRead();
    const id = db.menu.length ? Math.max(...db.menu.map(m => m.id)) + 1 : 1;
    const newItem = { id, ...item, popularity: 0 };
    db.menu.push(newItem);
    dbWrite(db);
    return newItem;
}

function updateMenuItem(id, fields) {
    const db = dbRead();
    const idx = db.menu.findIndex(m => m.id === id);
    if (idx === -1) return null;
    db.menu[idx] = { ...db.menu[idx], ...fields };
    dbWrite(db);
    return db.menu[idx];
}

function deleteMenuItem(id) {
    const db = dbRead();
    db.menu = db.menu.filter(m => m.id !== id);
    dbWrite(db);
}

function incrementPopularity(id) {
    const db = dbRead();
    const item = db.menu.find(m => m.id === id);
    if (item) {
        item.popularity = (item.popularity || 0) + 1;
        dbWrite(db);
    }
}


function getOffers() {
    return dbRead().offers;
}


function createOrder(userId, items, total) {
    const db = dbRead();
    const id = db.orders.length ? Math.max(...db.orders.map(o => o.id)) + 1 : 1;
    const order = {
        id,
        userId,
        items,
        total,
        createdAt: new Date().toISOString()
    };
    db.orders.push(order);
    dbWrite(db);
    return order;
}

function getOrdersByUser(userId) {
    return dbRead().orders.filter(o => o.userId === userId);
}

function sessionLogin(user) {
    const safe = { id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone || '' };
    sessionStorage.setItem('iceberg_session', JSON.stringify(safe));
}

function sessionLogout() {
    sessionStorage.removeItem('iceberg_session');
}

function sessionGet() {
    const raw = sessionStorage.getItem('iceberg_session');
    return raw ? JSON.parse(raw) : null;
}

function isLoggedIn() {
    return !!sessionGet();
}

function isAdmin() {
    const s = sessionGet();
    return s && s.role === 'admin';
}
