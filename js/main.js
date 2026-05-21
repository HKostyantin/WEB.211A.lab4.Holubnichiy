
const SEARCH_KEY = 'Search_example';
const navSearchInput = document.getElementById('navSearch');


function applySearchFilter() {
    const q = (navSearchInput.value || '').trim().toLowerCase();
    document.querySelectorAll('.menu-item').forEach(card => {
        const text = card.innerText.toLowerCase();
        card.style.display = (q === '' || text.includes(q)) ? '' : 'none';
    });
}


(function restoreSearch() {
    const saved = localStorage.getItem(SEARCH_KEY);
    if (saved) {
        navSearchInput.value = saved;
    }
})();

navSearchInput.addEventListener('input', function () {
    const q = this.value.trim();
    if (q) {
        localStorage.setItem(SEARCH_KEY, q);
    } else {
        localStorage.removeItem(SEARCH_KEY);
    }
    applySearchFilter();
});


window.applySearchFilter = applySearchFilter;