(function initCarousel() {
    const track     = document.getElementById('carouselTrack');
    const dotsWrap  = document.getElementById('carouselDots');
    const btnPrev   = document.getElementById('carouselPrev');
    const btnNext   = document.getElementById('carouselNext');

    if (!track || !offersData || offersData.length === 0) return;

    let current     = 0;
    let autoTimer   = null;
    const total     = offersData.length;

    
    offersData.forEach((offer, idx) => {
        const slide = document.createElement('div');
        slide.className = 'carousel-slide' + (idx === 0 ? ' active' : '');
        slide.style.setProperty('--slide-color', offer.color);
        slide.innerHTML = `
            <div class="slide-icon-wrap">
                <i class="${offer.icon}"></i>
            </div>
            <div class="slide-body">
                <span class="slide-badge">${offer.badge}</span>
                <h3 class="slide-title">${offer.title}</h3>
                <p class="slide-subtitle">${offer.subtitle}</p>
                <p class="slide-desc">${offer.description}</p>
                <div class="slide-price-row">
                    <span class="slide-price">${offer.price} грн</span>
                    <span class="slide-old-price">${offer.oldPrice} грн</span>
                </div>

            <div class="slide-price-row">
                <button class="slide-cart-btn" data-name="${offer.title}" data-price="${offer.price}">
                <i class="fa-solid fa-cart-plus"></i> В кошик
            </button>
            </div>
            </div>`;
            
        track.appendChild(slide);
    });

    offersData.forEach((_, idx) => {
        const dot = document.createElement('button');
        dot.className = 'carousel-dot' + (idx === 0 ? ' active' : '');
        dot.setAttribute('aria-label', ` ${idx + 1}`);
        dot.addEventListener('click', () => goTo(idx));
        dotsWrap.appendChild(dot);
    });

    const slides = track.querySelectorAll('.carousel-slide');
    const dots = dotsWrap.querySelectorAll('.carousel-dot');

    function goTo(index) {
        slides[current].classList.remove('active');
        dots[current].classList.remove('active');
        current = (index + total) % total;
        slides[current].classList.add('active');
        dots[current].classList.add('active');
    }

    function next() { goTo(current + 1); }
    function prev() { goTo(current - 1); }

    btnNext.addEventListener('click', () => { next(); resetAuto(); });
    btnPrev.addEventListener('click', () => { prev(); resetAuto(); });

   

    function startAuto() {
        autoTimer = setInterval(next, 5000);
    }
    function resetAuto() {
        clearInterval(autoTimer);
        startAuto();
    }

    startAuto();





    track.querySelectorAll('.slide-cart-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        cartAddItem({ name: btn.dataset.name, price: Number(btn.dataset.price) });
        cartOpen();
        btn.innerHTML = `<i class="fa-solid fa-check"></i> Додано`;
        setTimeout(() => {
            btn.innerHTML = `<i class="fa-solid fa-cart-plus"></i> В кошик`;
        }, 1200);
    });
    });

    track.closest('.carousel-wrapper').addEventListener('mouseenter', () => clearInterval(autoTimer));
    track.closest('.carousel-wrapper').addEventListener('mouseleave', startAuto);

})();