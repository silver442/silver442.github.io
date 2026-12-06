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

    // Translates the marked elements inside root (also used on markup rendered later)
    function translateIn(root, lang) {
        root.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.dataset.i18n;
            if (translations[lang][key] !== undefined) {
                el.textContent = translations[lang][key];
            }
        });

        root.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            const key = el.dataset.i18nPlaceholder;
            if (translations[lang][key] !== undefined) {
                el.placeholder = translations[lang][key];
            }
        });

        root.querySelectorAll('[data-i18n-aria]').forEach(el => {
            const key = el.dataset.i18nAria;
            if (translations[lang][key] !== undefined) {
                el.setAttribute('aria-label', translations[lang][key]);
            }
        });

        root.querySelectorAll('[data-i18n-alt]').forEach(el => {
            const key = el.dataset.i18nAlt;
            if (translations[lang][key] !== undefined) {
                el.alt = translations[lang][key];
            }
        });

        root.querySelectorAll('[data-i18n-title]').forEach(el => {
            const key = el.dataset.i18nTitle;
            if (translations[lang][key] !== undefined) {
                el.title = translations[lang][key];
            }
        });
    }

    function applyTexts(lang) {
        translateIn(document, lang);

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

    // Typewriter: splits the text of [data-typewriter] into hidden characters and reveals them
    // one by one. Runs after the initial translation so it types the current language.
    // Keystroke sound made with Web Audio (no audio file). Browsers keep audio muted until the
    // visitor interacts with the site, so it starts on the first click/key if typing is still going.
    function createKeySound() {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;

        const ctx = new AudioCtx();
        // Short burst of noise that decays fast, reused for every keystroke
        const buffer = ctx.createBuffer(1, Math.round(ctx.sampleRate * 0.03), ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 4);
        }

        const unlockEvents = ['pointerdown', 'keydown', 'touchstart'];
        const unlock = () => ctx.resume();
        ctx.resume().catch(() => {});
        unlockEvents.forEach(ev => document.addEventListener(ev, unlock, { passive: true }));

        let lastKeyAt = 0;
        return {
            key() {
                if (ctx.state !== 'running') return;
                const now = ctx.currentTime;
                // The code window types faster than a real keyboard: cap at ~28 clicks per second
                if (now - lastKeyAt < 0.035) return;
                lastKeyAt = now;

                const source = ctx.createBufferSource();
                source.buffer = buffer;
                source.playbackRate.value = 0.8 + Math.random() * 0.5;
                const filter = ctx.createBiquadFilter();
                filter.type = 'bandpass';
                filter.frequency.value = 1800 + Math.random() * 1400;
                filter.Q.value = 1.2;
                const gain = ctx.createGain();
                gain.gain.value = 0.25;
                source.connect(filter).connect(gain).connect(ctx.destination);
                source.start(now);
            },
            stop() {
                unlockEvents.forEach(ev => document.removeEventListener(ev, unlock));
                // Let the last click ring out before releasing the audio device
                setTimeout(() => ctx.close(), 200);
            },
        };
    }

    // Set when the visitor switches language: the typed text is replaced, so typing ends at once
    let stopTyping = false;

    function typewrite(container, { speed, startDelay, onKey, onDone }) {
        const textNodes = [];
        const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
            const node = walker.currentNode;
            // Indentation between blocks and the decorative cursor are not typed
            if (node.parentElement.closest('.cursor')) continue;
            if (!node.textContent.trim() && node.parentElement === container) continue;
            textNodes.push(node);
        }

        const chars = [];
        textNodes.forEach(node => {
            const fragment = document.createDocumentFragment();
            [...node.textContent].forEach(ch => {
                const span = document.createElement('span');
                span.className = 'tw-char';
                span.textContent = ch;
                fragment.appendChild(span);
                chars.push(span);
            });
            node.replaceWith(fragment);
        });
        container.classList.add('is-typing');

        let i = 0;
        let prev = null;
        function step() {
            // A language change replaces the text mid-typing: stop and show it as is
            if (stopTyping || i >= chars.length) {
                if (prev) prev.classList.remove('is-caret');
                container.classList.add('is-done');
                onDone?.();
                return;
            }
            const ch = chars[i++];
            if (prev) prev.classList.remove('is-caret');
            ch.classList.add('is-shown', 'is-caret');
            ch.closest('.ln')?.classList.add('is-started');
            prev = ch;
            const isSpace = !ch.textContent.trim();
            if (!isSpace) onKey?.();
            // Spaces go by faster, like a real typist
            setTimeout(step, isSpace ? speed / 3 : speed);
        }
        setTimeout(step, startDelay);
    }

    // Page titles type at a reading pace; the code window types fast like a pasted snippet
    const typeTargets = prefersReducedMotion ? [] : [...document.querySelectorAll('[data-typewriter]')].map(el => [
        el,
        el.classList.contains('code-window__body') ? { speed: 14, startDelay: 600 } : { speed: 70, startDelay: 300 },
    ]);

    if (typeTargets.length) {
        // The sound lives only while something is being typed
        const keySound = createKeySound();
        let pending = typeTargets.length;
        typeTargets.forEach(([el, options]) => typewrite(el, {
            ...options,
            onKey: () => keySound?.key(),
            onDone: () => { if (--pending === 0) keySound?.stop(); },
        }));
    }

    if (langBtn && langList) {
        langBtn.addEventListener('click', () => setLangMenu(langList.hidden, true));

        langOptions.forEach((opt, i) => {
            opt.addEventListener('click', () => {
                setLangMenu(false);
                langBtn.focus();
                if (opt.dataset.lang === currentLang) return;
                currentLang = opt.dataset.lang;
                stopTyping = true;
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

    let currentFilter = 'all';

    function applyFilter(filter) {
        filterables.forEach(el => {
            el.hidden = !matchesFilter(el, filter);
            // Items revealed by the filter may never have crossed the scroll observer
            el.classList.add('is-visible');
        });
    }

    filterBtns.forEach(btn => {
        const filter = btn.dataset.filter;
        const count = filterables.filter(el => matchesFilter(el, filter)).length;
        btn.querySelector('.filter-btn__count').textContent = `(${count})`;

        btn.addEventListener('click', () => {
            currentFilter = filter;
            filterBtns.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
            applyFilter(filter);
            if (filterStatus) {
                filterStatus.textContent = translations[currentLang].filter_status.replace('{n}', count);
            }
        });
    });

    // Project spotlight: clicking a grid card swaps it with the featured project
    const featured = document.querySelector('.featured[data-project]');
    const projectsGrid = document.getElementById('container-projects');

    const tagIcons = {
        'React': 'devicon-react-original colored',
        'Next.js': 'devicon-nextjs-plain',
        'TypeScript': 'devicon-typescript-plain colored',
        'NestJS': 'devicon-nestjs-original colored',
        'PostgreSQL': 'devicon-postgresql-plain colored',
        'Prisma': 'devicon-prisma-original',
        'Docker': 'devicon-docker-plain colored',
        'Supabase': 'devicon-supabase-plain colored',
        'Tailwind': 'devicon-tailwindcss-original colored',
        'HTML': 'devicon-html5-plain colored',
        'CSS': 'devicon-css3-plain colored',
    };
    const sourceIcons = { github: 'icon-github', youtube: 'icon-youtube', private: 'icon-lock' };

    const svgIcon = (name) => `<svg class="icon" aria-hidden="true"><use href="/Img/icons.svg#${name}"></use></svg>`;

    // Featured and grid cards share this shape, so either can be rendered as the other
    function readProject(el, liveSelector) {
        const img = el.querySelector('img');
        const source = el.querySelector('[data-source]');
        return {
            id: el.dataset.project,
            title: el.dataset.title,
            categories: el.dataset.categories,
            left: el.dataset.media === 'left' || !!el.querySelector('.project-card__media--left'),
            img: { src: img.getAttribute('src'), width: img.getAttribute('width'), height: img.getAttribute('height'), altKey: img.dataset.i18nAlt },
            descKey: el.querySelector('.featured__desc, .project-card__desc').dataset.i18n,
            tags: [...el.querySelectorAll('.tag')].map(tag => tag.textContent.trim()),
            live: el.querySelector(liveSelector).getAttribute('href'),
            source: source.dataset.source,
            sourceHref: source.getAttribute('href'),
        };
    }

    function renderFeatured(p) {
        Object.assign(featured.dataset, { project: p.id, title: p.title, categories: p.categories, media: p.left ? 'left' : 'center' });

        const img = featured.querySelector('.featured__media img');
        Object.assign(img, { src: p.img.src, width: p.img.width, height: p.img.height });
        img.dataset.i18nAlt = p.img.altKey;

        featured.querySelector('.featured__title').innerHTML = `<span class="hud-label__caret" aria-hidden="true">&gt;</span> ${p.title.toLowerCase()}`;
        featured.querySelector('.featured__desc').dataset.i18n = p.descKey;
        featured.querySelector('.tags').innerHTML = p.tags.map(tag =>
            `<li class="tag">${tagIcons[tag] ? `<i class="${tagIcons[tag]}" aria-hidden="true"></i>` : ''}${tag}</li>`).join('');

        const sourceBtn = p.source === 'private'
            ? `<button class="btn btn--secondary" type="button" data-modal-open data-source="private">${svgIcon('icon-lock')}<span data-i18n="proj_source"></span></button>`
            : `<a class="btn btn--secondary" href="${p.sourceHref}" target="_blank" rel="noopener noreferrer" data-source="${p.source}">
                ${svgIcon(sourceIcons[p.source])}<span data-i18n="${p.source === 'youtube' ? 'proj_channel' : 'proj_source'}"></span></a>`;
        featured.querySelector('.featured__btns').innerHTML = `
            <a class="btn btn--primary" href="${p.live}" target="_blank" rel="noopener noreferrer">
                ${svgIcon('icon-external')}<span data-i18n="proj_view"></span>${svgIcon('icon-arrow-up-right')}
            </a>${sourceBtn}`;

        translateIn(featured, currentLang);
    }

    function renderCard(li, p) {
        Object.assign(li.dataset, { project: p.id, title: p.title, categories: p.categories });

        const codeBtn = p.source === 'private'
            ? `<button class="project-card__code" type="button" data-modal-open data-source="private" data-i18n-aria="proj_private">${svgIcon('icon-lock')}</button>`
            : `<a class="project-card__code" href="${p.sourceHref}" target="_blank" rel="noopener noreferrer" data-source="${p.source}"
                data-i18n-aria="${p.source === 'youtube' ? `proj_channel_${p.id}` : `proj_code_${p.id}`}">${svgIcon(sourceIcons[p.source])}</a>`;
        li.innerHTML = `
            <article class="project-card hud-card">
                <div class="project-card__media${p.left ? ' project-card__media--left' : ''}">
                    <img src="${p.img.src}" alt="" data-i18n-alt="${p.img.altKey}" width="${p.img.width}" height="${p.img.height}" decoding="async">
                    <a class="project-card__ext" href="${p.live}" target="_blank" rel="noopener noreferrer" data-i18n-aria="proj_open_${p.id}">
                        ${svgIcon('icon-external')}
                    </a>
                </div>
                <div class="project-card__head">
                    <h2><button type="button" class="project-card__swap"><span class="visually-hidden" data-i18n="proj_spotlight"></span>${p.title}</button></h2>
                    ${codeBtn}
                </div>
                <p class="project-card__desc" data-i18n="${p.descKey}"></p>
                <ul class="tags">${p.tags.map(tag => `<li class="tag">${tag}</li>`).join('')}</ul>
            </article>`;

        translateIn(li, currentLang);
    }

    let isSwapping = false;

    async function swapProject(li, fromKeyboard) {
        if (isSwapping) return;
        isSwapping = true;

        const incoming = readProject(li, '.project-card__ext');
        const outgoing = readProject(featured, '.featured__btns .btn--primary');
        const animate = !prefersReducedMotion;

        featured.scrollIntoView({ behavior: animate ? 'smooth' : 'auto', block: 'nearest' });

        if (animate) {
            featured.classList.add('is-swapping');
            li.classList.add('is-swapping');
            // Fade out while the new image downloads, so it does not pop in afterwards
            const preload = new Image();
            preload.src = incoming.img.src;
            await Promise.all([
                new Promise(resolve => setTimeout(resolve, 200)),
                preload.decode().catch(() => {}),
            ]);
        }

        renderFeatured(incoming);
        renderCard(li, outgoing);
        applyFilter(currentFilter);

        if (animate) {
            li.offsetHeight; // commit the hidden state of the new card so it fades in
            featured.classList.remove('is-swapping');
            li.classList.remove('is-swapping');
        }

        // The pressed button was replaced; keep keyboard focus on the new featured project
        if (fromKeyboard) featured.focus({ preventScroll: true });
        isSwapping = false;
    }

    if (featured && projectsGrid) {
        projectsGrid.addEventListener('click', (e) => {
            const li = e.target.closest('li[data-project]');
            // The external link and repo buttons keep their own action instead of swapping
            if (!li || e.target.closest('a, button:not(.project-card__swap)')) return;
            swapProject(li, e.detail === 0);
        });
    }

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

    // Metric count-up: numbers climb from 0 to their value (keeping "+" / "%") when they enter view
    const counters = [...document.querySelectorAll('.metric-card__value')]
        .map(el => ({ el, match: el.textContent.trim().match(/^(\d+)(.*)$/) }))
        .filter(c => c.match);

    function countUp({ el, match }) {
        const target = Number(match[1]);
        const suffix = match[2];
        const duration = 1200;
        const start = performance.now();

        function frame(now) {
            const t = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - t, 3); // ease-out cubic
            el.textContent = `${Math.round(target * eased)}${suffix}`;
            if (t < 1) requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
    }

    if (counters.length && 'IntersectionObserver' in window && !prefersReducedMotion) {
        const counterObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                countUp(counters.find(c => c.el === entry.target));
                observer.unobserve(entry.target);
            });
        }, { threshold: 0.6 });

        counters.forEach(c => {
            c.el.textContent = `0${c.match[2]}`;
            counterObserver.observe(c.el);
        });
    }

    // Tech marquee: a hidden copy of the chips follows the originals so the loop has no gap
    document.querySelectorAll('.tech-marquee').forEach(marquee => {
        if (prefersReducedMotion) return;
        const track = marquee.querySelector('.tech-marquee__track');
        [...track.children].forEach(chip => {
            const copy = chip.cloneNode(true);
            copy.setAttribute('aria-hidden', 'true');
            track.appendChild(copy);
        });
        marquee.classList.add('is-running');
    });

    // Footer year
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    // Modals: close button, backdrop click, Escape and a focus trap
    function setupModal(modal) {
        let lastFocused = null;

        function getFocusables() {
            return modal.querySelectorAll('button, [href], input, iframe, [tabindex]:not([tabindex="-1"])');
        }

        function open() {
            lastFocused = document.activeElement;
            modal.classList.add('active');
            const focusables = getFocusables();
            (modal.querySelector('[data-autofocus]') || focusables[focusables.length - 1]).focus();
        }

        function close() {
            modal.classList.remove('active');
            if (lastFocused) lastFocused.focus();
        }

        modal.querySelectorAll('[data-modal-close]').forEach(btn => {
            btn.addEventListener('click', close);
        });
        modal.addEventListener('click', (e) => {
            if (e.target === modal) close();
        });

        document.addEventListener('keydown', (e) => {
            if (!modal.classList.contains('active')) return;

            if (e.key === 'Escape') {
                close();
                return;
            }

            if (e.key === 'Tab') {
                const focusables = getFocusables();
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

        return { open };
    }

    // Private repo modal
    const repoModalEl = document.getElementById('custom-modal');
    if (repoModalEl) {
        const repoModal = setupModal(repoModalEl);
        // Delegated: project cards re-render their private-repo buttons when swapped
        document.addEventListener('click', (e) => {
            if (e.target.closest('[data-modal-open]')) repoModal.open();
        });
    }

    // CV preview: "Download CV" shows the PDF first, with the download inside the modal.
    // Browsers without a built-in PDF viewer (e.g. Chrome on Android) keep the direct download.
    const cvModalEl = document.getElementById('cv-modal');
    const cvDownload = document.getElementById('cv-download');
    if (cvModalEl && cvDownload && navigator.pdfViewerEnabled) {
        const cvModal = setupModal(cvModalEl);
        const cvFrame = cvModalEl.querySelector('.cv-viewer__frame');

        cvDownload.addEventListener('click', (e) => {
            e.preventDefault();
            const href = cvHref(currentLang);
            cvModalEl.querySelectorAll('[data-cv-link]').forEach(link => { link.href = href; });
            // Loaded on first open (and again only if the language changed)
            const src = `${href}#view=FitH&navpanes=0`;
            if (cvFrame.getAttribute('src') !== src) cvFrame.src = src;
            cvModal.open();
        });
    }
});
