    const PAGE_SIZE = 3;
    let newsOffset = 0;
    let activeId   = null;

(function initNews() {
    const sidebar     = document.getElementById('newsSidebar');
    const contentArea = document.getElementById('newsContentArea');
    if (!sidebar || !contentArea || !newsData || newsData.length === 0) return;

    const statusLabel = {
        'normal':         'Звичайна',
        'important':      'Важлива',
        'very-important': 'Дуже важлива'
    };
    const statusIcon = {
        'normal':         'fa-solid fa-circle-info',
        'important':      'fa-solid fa-circle-exclamation',
        'very-important': 'fa-solid fa-triangle-exclamation'
    };


    const sorted = [...newsData].sort((a, b) => new Date(b.date) - new Date(a.date));



    function formatDate(dateStr) {
        const d = new Date(dateStr);
        return d.toLocaleDateString('uk-UA', { day: '2-digit', month: 'long', year: 'numeric' });
    }

    function isMobile() {
        return window.innerWidth <= 700;
    }



    function createSidebarItem(news) {
        const item = document.createElement('div');
        item.className = `news-sidebar-item news-${news.status}`;
        item.dataset.id = news.id;
        item.innerHTML = `
            <div class="news-sidebar-header">
                <i class="${statusIcon[news.status]} news-status-icon"></i>
                <div class="news-sidebar-meta">
                    <span class="news-sidebar-title">${news.title}</span>
                    <span class="news-sidebar-date">${formatDate(news.date)}</span>
                </div>
                <i class="fa-solid fa-chevron-right news-arrow"></i>
            </div>`;
        item.addEventListener('click', () => openNews(news, item));
        return item;
    }



    function renderPage() {
        const oldBtn = sidebar.querySelector('#newsMoreBtn');
        if (oldBtn) oldBtn.remove();

        const page = sorted.slice(newsOffset, newsOffset + PAGE_SIZE);
        page.forEach(news => {
            sidebar.appendChild(createSidebarItem(news));
        });
        newsOffset += page.length;

        if (newsOffset < sorted.length) {
            const moreBtn = document.createElement('button');
            moreBtn.id = 'newsMoreBtn';
            moreBtn.className = 'news-more-btn';
            moreBtn.innerHTML = `<i class="fa-solid fa-chevron-down"></i> Більше`;
            moreBtn.addEventListener('click', renderPage);
            sidebar.appendChild(moreBtn);
        }
    }

    renderPage();

    function showPlaceholder() {
        contentArea.innerHTML = `
            <div class="news-placeholder">
                <i class="fa-solid fa-hand-pointer"></i>
                <p>Оберіть новину зі списку, щоб прочитати</p>
            </div>`;
    }



    function buildArticleHTML(news) {
        return `
            <article class="news-article news-${news.status}">
                <div class="news-article-header">
                    <span class="news-article-badge">
                        <i class="${statusIcon[news.status]}"></i>
                        ${statusLabel[news.status]}
                    </span>
                    <h3 class="news-article-title">${news.title}</h3>
                    <time class="news-article-date">
                        <i class="fa-regular fa-calendar"></i>
                        ${formatDate(news.date)}
                    </time>
                </div>
                <div class="news-article-body">
                    ${news.content}
                </div>
                <button class="news-close-btn" id="newsCloseBtn">
                    <i class="fa-solid fa-xmark"></i> Згорнути
                </button>
            </article>`;
    }







    function openNews(news, itemEl) {
        if (isMobile()) {
            const prev = sidebar.querySelector('.news-inline-article');
            if (prev) prev.remove();

            if (activeId === news.id) {
                activeId = null;
                itemEl.classList.remove('active');
                return;
            }

            sidebar.querySelectorAll('.news-sidebar-item').forEach(el => el.classList.remove('active'));
            itemEl.classList.add('active');
            activeId = news.id;

            const inline = document.createElement('div');
            inline.className = 'news-inline-article';
            inline.innerHTML = buildArticleHTML(news);
            itemEl.after(inline);

            requestAnimationFrame(() => {
                inline.querySelector('.news-article').classList.add('visible');
            });

            inline.querySelector('#newsCloseBtn').addEventListener('click', () => {
                activeId = null;
                itemEl.classList.remove('active');
                inline.remove();
            });

        } else {
            if (activeId === news.id) {
                activeId = null;
                itemEl.classList.remove('active');
                showPlaceholder();
                return;
            }

            sidebar.querySelectorAll('.news-sidebar-item').forEach(el => el.classList.remove('active'));
            itemEl.classList.add('active');
            activeId = news.id;

            contentArea.innerHTML = buildArticleHTML(news);

            requestAnimationFrame(() => {
                contentArea.querySelector('.news-article').classList.add('visible');
            });

            document.getElementById('newsCloseBtn').addEventListener('click', () => {
                activeId = null;
                sidebar.querySelectorAll('.news-sidebar-item').forEach(el => el.classList.remove('active'));
                showPlaceholder();
            });
        }
    }


    window.addEventListener('resize', () => {
        const inline = sidebar.querySelector('.news-inline-article');
        if (inline && !isMobile()) {
            inline.remove();
            sidebar.querySelectorAll('.news-sidebar-item').forEach(el => el.classList.remove('active'));
            activeId = null;
            showPlaceholder();
        }
    });

})();