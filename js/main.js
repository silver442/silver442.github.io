document.addEventListener("DOMContentLoaded", () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let currentLang = localStorage.getItem('lang') || 'es';

    // Certificates carousel
    const track = document.getElementById('container-certificate');
    const btnNext = document.querySelector('.next-btn');
    const btnPrev = document.querySelector('.prev-btn');
    const wrapper = document.querySelector('.carousel-wrapper');

    let isMoving = false;
    let autoPlay = null;

    function getCertWidth() {
        const cert = document.querySelector('.certificado');
        const style = window.getComputedStyle(cert);
        return cert.offsetWidth + parseFloat(style.marginLeft) + parseFloat(style.marginRight);
    }

    function initCarousel() {
        const currentCerts = track.querySelectorAll('.certificado');
        currentCerts.forEach(c => c.classList.remove('activo'));
        currentCerts[1].classList.add('activo');
    }

    function moveNext() {
        if (isMoving) return;
        isMoving = true;

        const distance = getCertWidth();
        const currentCerts = track.querySelectorAll('.certificado');

        currentCerts[1].classList.remove('activo');
        currentCerts[2].classList.add('activo');

        track.style.transition = 'transform 0.5s ease-in-out';
        track.style.transform = `translateX(-${distance}px)`;

        setTimeout(() => {
            track.style.transition = 'none';
            track.appendChild(track.firstElementChild);
            track.style.transform = 'translateX(0)';
            isMoving = false;
        }, 500);
    }

    function movePrev() {
        if (isMoving) return;
        isMoving = true;

        const distance = getCertWidth();

        track.style.transition = 'none';
        track.insertBefore(track.lastElementChild, track.firstElementChild);
        track.style.transform = `translateX(-${distance}px)`;

        track.offsetHeight;

        track.style.transition = 'transform 0.5s ease-in-out';
        track.style.transform = 'translateX(0)';

        const currentCerts = track.querySelectorAll('.certificado');
        currentCerts[2].classList.remove('activo');
        currentCerts[1].classList.add('activo');

        setTimeout(() => {
            isMoving = false;
        }, 500);
    }

    function startAutoPlay() {
        if (prefersReducedMotion || autoPlay) return;
        autoPlay = setInterval(moveNext, 3500);
    }

    function stopAutoPlay() {
        clearInterval(autoPlay);
        autoPlay = null;
    }

    if (track && wrapper) {
        btnNext.addEventListener('click', moveNext);
        btnPrev.addEventListener('click', movePrev);

        wrapper.addEventListener('mouseenter', stopAutoPlay);
        wrapper.addEventListener('mouseleave', startAutoPlay);
        wrapper.addEventListener('focusin', stopAutoPlay);
        wrapper.addEventListener('focusout', startAutoPlay);

        initCarousel();
        startAutoPlay();
    }

    // Mobile menu
    const hamburger = document.getElementById('hamburger');
    const mainNav = document.getElementById('main-nav');

    function setMenu(open) {
        hamburger.classList.toggle('active', open);
        mainNav.classList.toggle('active', open);
        hamburger.setAttribute('aria-expanded', String(open));
    }

    if (hamburger && mainNav) {
        hamburger.addEventListener('click', () => {
            setMenu(!mainNav.classList.contains('active'));
        });

        mainNav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => setMenu(false));
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && mainNav.classList.contains('active')) {
                setMenu(false);
                hamburger.focus();
            }
        });
    }

    // Language
    function cvHref(lang) {
        return lang === 'es'
            ? '/docs/CV_Silvestre_DesarrolladorSoftware.pdf'
            : '/docs/CV_Silvestre_SoftwareEngineer.pdf';
    }

    function applyTexts(lang) {
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.dataset.i18n;
            if (translations[lang][key] !== undefined) {
                el.textContent = translations[lang][key];
            }
        });

        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            const key = el.dataset.i18nPlaceholder;
            if (translations[lang][key] !== undefined) {
                el.placeholder = translations[lang][key];
            }
        });

        document.querySelectorAll('[data-i18n-aria]').forEach(el => {
            const key = el.dataset.i18nAria;
            if (translations[lang][key] !== undefined) {
                el.setAttribute('aria-label', translations[lang][key]);
            }
        });

        document.querySelectorAll('[data-i18n-alt]').forEach(el => {
            const key = el.dataset.i18nAlt;
            if (translations[lang][key] !== undefined) {
                el.alt = translations[lang][key];
            }
        });

        document.querySelectorAll('#cv-download, #resume-link').forEach(link => {
            link.href = cvHref(lang);
        });

        document.documentElement.lang = lang;
        localStorage.setItem('lang', lang);
    }

    // Cross-fade of the whole page with the View Transitions API; instant swap where unsupported
    function applyLanguage(lang, animate = true) {
        if (animate && document.startViewTransition && !prefersReducedMotion) {
            document.startViewTransition(() => applyTexts(lang));
        } else {
            applyTexts(lang);
        }
    }

    // Language dropdown
    const langBtn = document.getElementById('lang-btn');
    const langList = document.getElementById('lang-list');
    const langCurrent = document.getElementById('lang-current');
    const langOptions = langList ? [...langList.querySelectorAll('[data-lang]')] : [];

    function updateSwitch(lang) {
        if (langCurrent) langCurrent.textContent = lang.toUpperCase();
        langOptions.forEach(opt => opt.setAttribute('aria-checked', String(opt.dataset.lang === lang)));
    }

    function setLangMenu(open, focusSelected = false) {
        langList.hidden = !open;
        langBtn.setAttribute('aria-expanded', String(open));
        if (open && focusSelected) {
            (langOptions.find(opt => opt.dataset.lang === currentLang) || langOptions[0]).focus();
        }
    }

    applyLanguage(currentLang, false);
    updateSwitch(currentLang);

    if (langBtn && langList) {
        langBtn.addEventListener('click', () => setLangMenu(langList.hidden, true));

        langOptions.forEach((opt, i) => {
            opt.addEventListener('click', () => {
                setLangMenu(false);
                langBtn.focus();
                if (opt.dataset.lang === currentLang) return;
                currentLang = opt.dataset.lang;
                applyLanguage(currentLang);
                updateSwitch(currentLang);
            });

            opt.addEventListener('keydown', (e) => {
                if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                    e.preventDefault();
                    const step = e.key === 'ArrowDown' ? 1 : -1;
                    langOptions[(i + step + langOptions.length) % langOptions.length].focus();
                }
            });
        });

        langList.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' || e.key === 'Tab') {
                setLangMenu(false);
                if (e.key === 'Escape') langBtn.focus();
            }
        });

        document.addEventListener('click', (e) => {
            if (!langList.hidden && !e.target.closest('.lang-menu')) setLangMenu(false);
        });
    }

    // Contact form
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        const submitBtn = document.getElementById('form-submit');
        const submitLabel = document.getElementById('form-submit-label');
        const statusEl = document.getElementById('form-status');

        function setStatus(key = '', type = '') {
            statusEl.textContent = key ? translations[currentLang][key] : '';
            statusEl.className = type ? `form-status ${type}` : 'form-status';
        }

        // "Clear" (and the reset after a successful send) also wipes the previous status
        contactForm.addEventListener('reset', () => setStatus());

        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            if (!contactForm.checkValidity()) {
                setStatus('form_invalid', 'error');
                contactForm.querySelector(':invalid').focus();
                return;
            }

            submitBtn.disabled = true;
            submitLabel.textContent = translations[currentLang].form_sending;
            setStatus();

            const data = {
                name: contactForm.name.value,
                email: contactForm.email.value,
                message: contactForm.message.value,
                _gotcha: contactForm._gotcha.value,
            };

            try {
                const response = await fetch('https://formspree.io/f/xwvynajn', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',
                    },
                    body: JSON.stringify(data),
                });

                if (response.ok) {
                    contactForm.reset();
                    setStatus('form_success', 'success');
                } else {
                    setStatus('form_error', 'error');
                }
            } catch {
                setStatus('form_error', 'error');
            } finally {
                submitBtn.disabled = false;
                submitLabel.textContent = translations[currentLang].form_submit;
            }
        });
    }

    // Project filters
    const filterBtns = document.querySelectorAll('[data-filter]');
    const filterables = [...document.querySelectorAll('[data-categories]')];
    const filterStatus = document.getElementById('filter-status');

    function matchesFilter(el, filter) {
        return filter === 'all' || el.dataset.categories.split(' ').includes(filter);
    }

    filterBtns.forEach(btn => {
        const filter = btn.dataset.filter;
        const count = filterables.filter(el => matchesFilter(el, filter)).length;
        btn.querySelector('.filter-btn__count').textContent = `(${count})`;

        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
            filterables.forEach(el => {
                el.hidden = !matchesFilter(el, filter);
                // Items revealed by the filter may never have crossed the scroll observer
                el.classList.add('is-visible');
            });
            if (filterStatus) {
                filterStatus.textContent = translations[currentLang].filter_status.replace('{n}', count);
            }
        });
    });

    // Mail links: the address is assembled here so it never appears in plain text in the HTML
    document.querySelectorAll('.js-mail').forEach(link => {
        link.href = `mailto:${link.dataset.user}@${link.dataset.domain}`;
    });

    // Scroll reveal (items in the same group appear one after another)
    const revealItems = document.querySelectorAll('.reveal');
    document.querySelectorAll('#container-projects, .timeline, .metrics').forEach(group => {
        group.querySelectorAll(':scope > .reveal').forEach((item, i) => {
            item.style.setProperty('--reveal-delay', `${Math.min(i, 4) * 90}ms`);
        });
    });
    if ('IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        revealItems.forEach(item => revealObserver.observe(item));
    } else {
        revealItems.forEach(item => item.classList.add('is-visible'));
    }

    // Footer year
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    // Private repo modal
    const modal = document.getElementById('custom-modal');
    let lastFocused = null;

    function getModalFocusables() {
        return modal.querySelectorAll('button, [href], input, [tabindex]:not([tabindex="-1"])');
    }

    function openModal() {
        lastFocused = document.activeElement;
        modal.classList.add('active');
        const focusables = getModalFocusables();
        focusables[focusables.length - 1].focus();
    }

    function closeModal() {
        modal.classList.remove('active');
        if (lastFocused) lastFocused.focus();
    }

    if (modal) {
        document.querySelectorAll('[data-modal-open]').forEach(btn => {
            btn.addEventListener('click', openModal);
        });
        modal.querySelectorAll('[data-modal-close]').forEach(btn => {
            btn.addEventListener('click', closeModal);
        });
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });

        document.addEventListener('keydown', (e) => {
            if (!modal.classList.contains('active')) return;

            if (e.key === 'Escape') {
                closeModal();
                return;
            }

            if (e.key === 'Tab') {
                const focusables = getModalFocusables();
                const first = focusables[0];
                const last = focusables[focusables.length - 1];
                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault();
                    last.focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                }
            }
        });
    }
});
