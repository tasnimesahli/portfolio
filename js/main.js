document.addEventListener('DOMContentLoaded', () => {
    // Mobile Navigation Toggle
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const navLinksContainer = document.getElementById('nav-links');

    function closeMobileMenu() {
        if (!navLinksContainer || !mobileMenuBtn) return;
        navLinksContainer.classList.remove('open');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
        const icon = mobileMenuBtn.querySelector('i');
        if (icon) icon.className = 'fas fa-bars';
    }

    if (mobileMenuBtn && navLinksContainer) {
        mobileMenuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = navLinksContainer.classList.toggle('open');
            mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
            const icon = mobileMenuBtn.querySelector('i');
            if (icon) icon.className = isOpen ? 'fas fa-xmark' : 'fas fa-bars';
        });

        navLinksContainer.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', closeMobileMenu);
        });

        document.addEventListener('click', (e) => {
            if (!navLinksContainer.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
                closeMobileMenu();
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeMobileMenu();
        });
    }

    // Navbar scroll styling, scroll progress bar & Active Section Spy
    const navbar = document.getElementById('navbar');
    const scrollProgress = document.getElementById('scrollProgress');
    const navAnchors = document.querySelectorAll('.nav-links a[href^="#"], .btn-nav-contact[href^="#"]');
    const sections = Array.from(new Set(Array.from(navAnchors).map(a => a.getAttribute('href'))))
        .map(selector => document.querySelector(selector))
        .filter(Boolean);
    let scrollTicking = false;

    function updateNavState() {
        const y = window.scrollY;
        if (navbar) {
            navbar.classList.toggle('scrolled', y > 24);
        }

        if (scrollProgress) {
            const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
            const ratio = Math.min(1, Math.max(0, y / maxScroll));
            scrollProgress.style.transform = `scaleX(${ratio.toFixed(4)})`;
        }

        const scrollPos = y + 140;
        let activeId = '';
        sections.forEach(section => {
            if (section.offsetTop <= scrollPos) {
                activeId = section.id;
            }
        });

        navAnchors.forEach(anchor => {
            const target = anchor.getAttribute('href').slice(1);
            anchor.classList.toggle('active', target === activeId);
        });
        scrollTicking = false;
    }

    window.addEventListener('scroll', () => {
        if (!scrollTicking) {
            window.requestAnimationFrame(updateNavState);
            scrollTicking = true;
        }
    }, { passive: true });
    updateNavState();

    // Language Switcher
    const languageSwitcher = document.getElementById('language-switcher');
    const supportedLangs = ['en', 'fr', 'ar'];
    const storedLang = localStorage.getItem('lang');
    const initialLang = supportedLangs.includes(storedLang) ? storedLang : 'en';

    if (languageSwitcher) {
        languageSwitcher.value = initialLang;
        languageSwitcher.addEventListener('change', (e) => {
            const lang = supportedLangs.includes(e.target.value) ? e.target.value : 'en';
            setLanguage(lang);
            localStorage.setItem('lang', lang);
        });
    }

    function setLanguage(lang) {
        const dict = translations[lang] || translations.en;

        document.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            if (dict[key]) {
                element.textContent = dict[key];
            }
        });

        document.querySelectorAll('[data-i18n-alt]').forEach(element => {
            const key = element.getAttribute('data-i18n-alt');
            if (dict[key]) {
                element.setAttribute('alt', dict[key]);
            }
        });

        document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
        document.documentElement.setAttribute('lang', lang);
    }

    setLanguage(initialLang);

    // IntersectionObserver for Subtle Scroll Reveals & Staggered Items
    const revealEls = document.querySelectorAll('.reveal-up, .reveal-item');
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

        revealEls.forEach(el => {
            if (!el.classList.contains('visible')) {
                observer.observe(el);
            }
        });
    } else {
        revealEls.forEach(el => el.classList.add('visible'));
    }

    // Live Message Character Counter
    const messageInput = document.getElementById('message');
    const charCounter = document.getElementById('charCounter');

    if (messageInput && charCounter) {
        const maxLen = messageInput.getAttribute('maxlength') || 500;
        const updateCounter = () => {
            charCounter.textContent = `${messageInput.value.length} / ${maxLen}`;
        };
        messageInput.addEventListener('input', updateCounter);
        updateCounter();
    }

    // Contact Form Submission (Formspree)
    const contactForm = document.getElementById('contactForm');
    const submitBtn = document.getElementById('submitBtn');
    const formSuccess = document.getElementById('formSuccess');
    const formError = document.getElementById('formError');

    if (contactForm && submitBtn) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btnText = submitBtn.querySelector('.btn-text');
            const spinner = submitBtn.querySelector('.fa-spinner');

            if (formSuccess) formSuccess.classList.add('d-none');
            if (formError) formError.classList.add('d-none');

            btnText.classList.add('d-none');
            spinner.classList.remove('d-none');
            submitBtn.disabled = true;

            try {
                const response = await fetch(contactForm.action, {
                    method: 'POST',
                    body: new FormData(contactForm),
                    headers: { 'Accept': 'application/json' }
                });

                if (response.ok) {
                    contactForm.reset();
                    if (charCounter) charCounter.textContent = '0 / 500';
                    if (formSuccess) {
                        formSuccess.classList.remove('d-none');
                        setTimeout(() => formSuccess.classList.add('d-none'), 5000);
                    }
                } else {
                    if (formError) formError.classList.remove('d-none');
                }
            } catch (error) {
                if (formError) formError.classList.remove('d-none');
            } finally {
                btnText.classList.remove('d-none');
                spinner.classList.add('d-none');
                submitBtn.disabled = false;
            }
        });
    }

    // Soft Glowing Lavender Cursor Follower (Fine Pointer & Motion Enabled Only)
    const cursorGlow = document.getElementById('cursorGlow');
    const cursorRing = document.getElementById('cursorRing');
    const canUseCursor =
        cursorGlow &&
        cursorRing &&
        window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (canUseCursor) {
        let targetX = -200;
        let targetY = -200;
        let ringX = -200;
        let ringY = -200;
        let glowX = -200;
        let glowY = -200;
        let visible = false;
        let rafId = null;

        const interactiveSelector = 'a, button, select, [role="button"], .btn, .tech-chip, .design-tool, .year-node';
        const cardSelector = '.glass-card, .photo-frame, .highlight-item, .hobby-item, .tech-tag';
        const inputSelector = 'input, textarea';

        function renderCursor() {
            // Smooth trailing delay: ring follows briskly, ambient glow drifts gently
            ringX += (targetX - ringX) * 0.16;
            ringY += (targetY - ringY) * 0.16;
            glowX += (targetX - glowX) * 0.085;
            glowY += (targetY - glowY) * 0.085;

            cursorRing.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0) translate3d(-50%, -50%, 0)`;
            cursorGlow.style.transform = `translate3d(${glowX.toFixed(2)}px, ${glowY.toFixed(2)}px, 0) translate3d(-50%, -50%, 0)`;

            if (Math.abs(targetX - glowX) > 0.15 || Math.abs(targetY - glowY) > 0.15 || Math.abs(targetX - ringX) > 0.15 || Math.abs(targetY - ringY) > 0.15) {
                rafId = window.requestAnimationFrame(renderCursor);
            } else {
                rafId = null;
            }
        }

        function scheduleRender() {
            if (rafId === null) {
                rafId = window.requestAnimationFrame(renderCursor);
            }
        }

        function updateCursorState(target) {
            cursorRing.classList.remove('is-interactive', 'is-card', 'is-input');
            cursorGlow.classList.remove('is-interactive');
            if (!(target instanceof Element)) return;

            if (target.closest(inputSelector)) {
                cursorRing.classList.add('is-input');
            } else if (target.closest(interactiveSelector)) {
                cursorRing.classList.add('is-interactive');
                cursorGlow.classList.add('is-interactive');
            } else if (target.closest(cardSelector)) {
                cursorRing.classList.add('is-card');
            }
        }

        window.addEventListener('pointermove', (e) => {
            if (e.pointerType !== 'mouse') return;
            targetX = e.clientX;
            targetY = e.clientY;
            if (!visible) {
                ringX = targetX;
                ringY = targetY;
                glowX = targetX;
                glowY = targetY;
                visible = true;
                cursorGlow.classList.add('is-visible');
                cursorRing.classList.add('is-visible');
            }
            updateCursorState(e.target);
            scheduleRender();
        }, { passive: true });

        window.addEventListener('pointerdown', (e) => {
            if (e.pointerType === 'mouse') cursorRing.classList.add('is-pressing');
        }, { passive: true });

        window.addEventListener('pointerup', () => {
            cursorRing.classList.remove('is-pressing');
        }, { passive: true });

        document.addEventListener('mouseleave', () => {
            visible = false;
            cursorGlow.classList.remove('is-visible');
            cursorRing.classList.remove('is-visible', 'is-interactive', 'is-card', 'is-input', 'is-pressing');
        });
    }
});
