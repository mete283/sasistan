/* Sayfalar arası geçiş animasyonu: ortada dönen gri halka */
(function () {
    var KEY = 'nm-gecis', EN_AZ = 250, el, zaman, basla = Date.now();
    /* index.html'deki etiket: uygulama ilk açılırken de halka görünsün */
    var acilis = !!(document.currentScript && document.currentScript.hasAttribute('data-acilis'));
    function koyuMu() {
        try {
            var m = localStorage.getItem('nextmove-theme-mode') || localStorage.getItem('nextmove-theme') || 'system';
            return m === 'dark' || (m === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
        } catch (e) { return false; }
    }
    var st = document.createElement('style');
    st.textContent = '#nm-gecis{position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;opacity:0;visibility:hidden;transition:opacity .18s,visibility 0s .18s}'
        + '#nm-gecis.ac{opacity:1;visibility:visible;transition:opacity .12s}'
        + '#nm-gecis i{width:40px;height:40px;box-sizing:border-box;border-radius:50%;border:4px solid rgba(154,160,166,.25);border-top-color:#9aa0a6;animation:nm-don .8s linear infinite}'
        + '@keyframes nm-don{to{transform:rotate(360deg)}}'
        + '@media (prefers-reduced-motion:reduce){#nm-gecis i{animation-duration:2s}}';
    (document.head || document.documentElement).appendChild(st);

    function goster() {
        if (!el) {
            el = document.createElement('div');
            el.id = 'nm-gecis';
            el.setAttribute('aria-hidden', 'true');
            el.innerHTML = '<i></i>';
            document.documentElement.appendChild(el);
        }
        el.style.background = koyuMu() ? '#121212' : '#ffffff';
        el.classList.add('ac');
        clearTimeout(zaman);
        zaman = setTimeout(gizle, 8000); /* sayfa değişmezse takılı kalmasın */
    }
    function gizle() {
        clearTimeout(zaman);
        if (el) el.classList.remove('ac');
    }

    /* Sayfadan çıkarken */
    window.addEventListener('beforeunload', function () {
        try { sessionStorage.setItem(KEY, acilis ? 'acilis' : '1'); } catch (e) {}
        goster();
    });
    /* Yeni sayfa açılırken */
    var gelen = null, ilk = false;
    try {
        gelen = sessionStorage.getItem(KEY);
        sessionStorage.removeItem(KEY);
        /* bu oturumdaki ilk açılış (yönlendirme olsa da beforeunload'a güvenmez) */
        ilk = !sessionStorage.getItem('nm-acildi');
    } catch (e) {}
    if (gelen || acilis || ilk) {
        if (acilis || ilk || gelen === 'acilis') EN_AZ = 800;
        goster();
        /* süre, halka ekrana gerçekten çizildikten sonra başlar */
        var cizildi = 0, hazir = false;
        var bitir = function () {
            if (hazir && cizildi) setTimeout(gizle, Math.max(0, EN_AZ - (Date.now() - cizildi)));
        };
        requestAnimationFrame(function () { requestAnimationFrame(function () { cizildi = Date.now(); bitir(); }); });
        var oldu = function () {
            hazir = true;
            /* index'ten hemen yönlendirilirse işaret NextMove'da kullanılsın */
            try { sessionStorage.setItem('nm-acildi', '1'); } catch (e) {}
            bitir();
        };
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', oldu);
        else oldu();
    }
    /* Geri tuşuyla önbellekten dönünce */
    window.addEventListener('pageshow', function (e) { if (e.persisted) gizle(); });
})();
