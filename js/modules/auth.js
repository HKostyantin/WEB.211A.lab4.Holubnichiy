
function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function validatePassword(password) {
    return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=]).{8,}$/.test(password);
}

function setFieldError(input, msg) {
    const wrap = input.closest('.auth-field');
    if (!wrap) return;
    wrap.classList.add('error');
    wrap.classList.remove('success');
    const hint = wrap.querySelector('.field-hint');
    if (hint) hint.textContent = msg;
}

function setFieldSuccess(input) {
    const wrap = input.closest('.auth-field');
    if (!wrap) return;
    wrap.classList.remove('error');
    wrap.classList.add('success');
    const hint = wrap.querySelector('.field-hint');
    if (hint) hint.textContent = '';
}

function clearFieldState(input) {
    const wrap = input.closest('.auth-field');
    if (!wrap) return;
    wrap.classList.remove('error', 'success');
    const hint = wrap.querySelector('.field-hint');
    if (hint) hint.textContent = '';
}


function validateRegisterForm(form) {
    const name     = form.querySelector('#reg-name');
    const email    = form.querySelector('#reg-email');
    const phone    = form.querySelector('#reg-phone');
    const pass     = form.querySelector('#reg-pass');
    const passConf = form.querySelector('#reg-pass-confirm');
    let valid = true;

    if (!name.value.trim() || name.value.trim().length < 2) {
        setFieldError(name, "Введіть ім'я (мінімум 2 символи)");
        valid = false;
    } else {
        setFieldSuccess(name);
    }

    if (!validateEmail(email.value)) {
        setFieldError(email, 'Введіть коректний email (наприклад: user@gmail.com)');
        valid = false;
    } else if (getUserByEmail(email.value)) {
        setFieldError(email, 'Цей email вже зареєстровано');
        valid = false;
    } else {
        setFieldSuccess(email);
    }

    if (phone.value.trim() && !/^\+?[\d\s\(\)\-]{10,15}$/.test(phone.value.trim())) {
        setFieldError(phone, 'Введіть коректний номер телефону');
        valid = false;
    } else {
        setFieldSuccess(phone);
    }


    if (!validatePassword(pass.value)) {
        setFieldError(pass, 'Мінімум 8 символів: велика, мала літера, цифра та спецсимвол (!@#$...)');
        valid = false;
    } else {
        setFieldSuccess(pass);
    }

    if (pass.value !== passConf.value) {
        setFieldError(passConf, 'Паролі не збігаються');
        valid = false;
    } else if (passConf.value) {
        setFieldSuccess(passConf);
    }

    return valid;
}

function handleRegister(form) {
    if (!validateRegisterForm(form)) return;

    const name     = form.querySelector('#reg-name').value.trim();
    const email    = form.querySelector('#reg-email').value.trim();
    const phone    = form.querySelector('#reg-phone').value.trim();
    const password = form.querySelector('#reg-pass').value;

    const user = createUser({ name, email, phone, password });
    sessionLogin(user);
    showAuthMessage('Реєстрація успішна! Ласкаво просимо, ' + name + '!', 'success');
    setTimeout(() => {
        closeAuthModal();
        updateAuthButton();
    }, 1500);
}



function handleLogin(form) {
    const email = form.querySelector('#login-email').value.trim();
    const pass  = form.querySelector('#login-pass').value;

    const user = getUserByEmail(email);
    if (!user || user.password !== pass) {
        showAuthMessage('Авторизацію не пройдено. Перевірте дані та спробуйте ще раз.', 'error');
        return;
    }

    sessionLogin(user);
    showAuthMessage('Вхід успішний! Ласкаво просимо, ' + user.name + '!', 'success');
    setTimeout(() => {
        closeAuthModal();
        updateAuthButton();
        if (typeof isAdmin === 'function' && isAdmin()) {
            document.getElementById('adminPanel')?.scrollIntoView({ behavior: 'smooth' });
        }
    }, 1200);
}


function showAuthMessage(text, type) {
    let msg = document.getElementById('authMessage');
    if (!msg) {
        msg = document.createElement('div');
        msg.id = 'authMessage';
        document.querySelector('.auth-modal').appendChild(msg);
    }
    msg.className = 'auth-message ' + type;
    msg.textContent = text;
    msg.style.display = 'block';
    if (type === 'success') {
        setTimeout(() => { msg.style.display = 'none'; }, 2500);
    }
}

function closeAuthModal() {
    const modal = document.getElementById('authModal');
    if (modal) modal.classList.remove('active');
}

function updateAuthButton() {
    const btn = document.getElementById('openAuthModal');
    const adminBtn = document.getElementById('scrollToAdminBtn');
    const user = sessionGet();
    
    if (typeof renderAdminPanel === 'function') {
        renderAdminPanel();
    }
    
    if (adminBtn) {
        adminBtn.style.display = (user && user.role === 'admin') ? 'inline-block' : 'none';
    }

    if (!btn) return;
    if (user) {
        btn.innerHTML = `<i class="fa-solid fa-user-check"></i> ${user.name}`;
        btn.classList.add('logged-in');
        btn.onclick = () => openProfileModal();
    } else {
        btn.innerHTML = `<i class="fa-solid fa-user"></i> Увійти`;
        btn.classList.remove('logged-in');
        btn.onclick = () => openAuthModal();
    }
}

function openAuthModal() {
    document.getElementById('authModal').classList.add('active');
}


function openProfileModal() {
    const user = sessionGet();
    if (!user) return;
    const orders = getOrdersByUser(user.id);

    let ordersHtml = orders.length === 0
        ? '<p class="profile-no-orders">Замовлень ще немає</p>'
        : orders.map(o => `
            <div class="profile-order">
                <span class="order-date">${new Date(o.createdAt).toLocaleDateString('uk-UA')}</span>
                <span class="order-items">${o.items.map(i => i.item.name + ' ×' + i.qty).join(', ')}</span>
                <span class="order-total">${o.total.toFixed(2)} грн</span>
            </div>`).join('');

    document.getElementById('profile-name-val').textContent = user.name;
    document.getElementById('profile-email-val').textContent = user.email;
    document.getElementById('profile-phone-val').textContent = user.phone || 'не вказано';
    document.getElementById('profile-orders-list').innerHTML = ordersHtml;
    document.getElementById('profileModal').classList.add('active');
}

function handleProfileUpdate() {
    const user = sessionGet();
    if (!user) return;

    const newPhone = document.getElementById('profile-phone-edit').value.trim();
    const newPass  = document.getElementById('profile-new-pass').value;
    const oldPass  = document.getElementById('profile-old-pass').value;

    const dbUser = getUserByEmail(user.email);

    if (newPass) {
        if (dbUser.password !== oldPass) {
            document.getElementById('profile-msg').textContent = ' Поточний пароль невірний';
            document.getElementById('profile-msg').className = 'auth-message error';
            return;
        }
        if (!validatePassword(newPass)) {
            document.getElementById('profile-msg').textContent = 'Новий пароль не відповідає вимогам';
            document.getElementById('profile-msg').className = 'auth-message error';
            return;
        }
        updateUser(user.id, { password: newPass, phone: newPhone });
    } else {
        updateUser(user.id, { phone: newPhone });
    }


    const updated = { ...user, phone: newPhone };
    sessionStorage.setItem('iceberg_session', JSON.stringify(updated));

    document.getElementById('profile-msg').textContent = 'Дані оновлено';
    document.getElementById('profile-msg').className = 'auth-message success';
    document.getElementById('profile-phone-val').textContent = newPhone || 'не вказано';
}


async function initAuth() {
    await dbInit();
    updateAuthButton();

    const openBtn = document.getElementById('openAuthModal');
    if (openBtn && !sessionGet()) {
        openBtn.addEventListener('click', openAuthModal);
    }

    document.getElementById('closeAuthModal')?.addEventListener('click', closeAuthModal);
    document.getElementById('authModal')?.addEventListener('click', e => {
        if (e.target.id === 'authModal') closeAuthModal();
    });

 
    document.querySelectorAll('.auth-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            document.getElementById('tab-login').hidden = true;
            document.getElementById('tab-register').hidden = true;
            document.getElementById('tab-' + tab.dataset.tab).hidden = false;
            const msg = document.getElementById('authMessage');
            if (msg) msg.style.display = 'none';
        });
    });


    document.getElementById('btn-login')?.addEventListener('click', () => {
        handleLogin(document.getElementById('tab-login'));
    });


    document.getElementById('btn-register')?.addEventListener('click', () => {
        handleRegister(document.getElementById('tab-register'));
    });

    ['#reg-name','#reg-email','#reg-phone','#reg-pass','#reg-pass-confirm'].forEach(sel => {
        const el = document.querySelector(sel);
        if (el) el.addEventListener('blur', () => validateRegisterForm(document.getElementById('tab-register')));
    });

  
    document.getElementById('closeProfileModal')?.addEventListener('click', () => {
        document.getElementById('profileModal').classList.remove('active');
    });
    document.getElementById('profileModal')?.addEventListener('click', e => {
        if (e.target.id === 'profileModal') document.getElementById('profileModal').classList.remove('active');
    });

    document.getElementById('btn-logout')?.addEventListener('click', () => {
        sessionLogout();
        document.getElementById('profileModal').classList.remove('active');
        updateAuthButton();
    });


    document.getElementById('btn-profile-save')?.addEventListener('click', handleProfileUpdate);
}
