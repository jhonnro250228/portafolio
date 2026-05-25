/* ============================================================
   JRsolutions — script.js
   GSAP 3.12 + Lenis Smooth Scroll (Awwwards level)
   ============================================================ */

// ── 1. GSAP + LENIS SETUP (FIX CRÍTICO) ──────────────────────
gsap.registerPlugin(ScrollTrigger);

let lenis;
if (typeof Lenis !== 'undefined') {
    lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smooth: true,
        smoothTouch: false,
    });

    // Conectar Lenis → ScrollTrigger (el fix principal)
    lenis.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
    });
} else {
    console.warn("Lenis no pudo cargarse. El scroll suave está desactivado.");
}

gsap.ticker.lagSmoothing(0);


// ── 2. CURSOR PERSONALIZADO ───────────────────────────────────
const cursor    = document.getElementById('cursor');
const cursorDot = document.getElementById('cursor-dot');

if (cursor && !('ontouchstart' in window)) {
    const xTo  = gsap.quickTo(cursor,    "x", { duration: 0.6, ease: "power3" });
    const yTo  = gsap.quickTo(cursor,    "y", { duration: 0.6, ease: "power3" });
    const xDot = gsap.quickTo(cursorDot, "x", { duration: 0.1 });
    const yDot = gsap.quickTo(cursorDot, "y", { duration: 0.1 });

    window.addEventListener("mousemove", (e) => {
        xTo(e.clientX); yTo(e.clientY);
        xDot(e.clientX); yDot(e.clientY);
    });

    document.querySelectorAll('a, button, .service-card, .portfolio-item, .price-card').forEach(el => {
        el.addEventListener('mouseenter', () => cursor.classList.add('cursor--hover'));
        el.addEventListener('mouseleave', () => cursor.classList.remove('cursor--hover'));
    });

    document.addEventListener('mouseleave', () => gsap.to([cursor, cursorDot], { opacity: 0, duration: 0.3 }));
    document.addEventListener('mouseenter', () => gsap.to([cursor, cursorDot], { opacity: 1, duration: 0.3 }));
}

// ── 2.1 ELEMENTOS MAGNÉTICOS (NIVEL AWWWARDS) ────────────────
document.querySelectorAll('.magnetic').forEach(el => {
    el.addEventListener('mousemove', function(e) {
        const rect = this.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;

        gsap.to(this, {
            x: x * 0.3,
            y: y * 0.3,
            duration: 0.5,
            ease: "power2.out"
        });
    });
    el.addEventListener('mouseleave', function() {
        gsap.to(this, { x: 0, y: 0, duration: 0.5, ease: "elastic.out(1, 0.3)" });
    });
});

// ── 3. PRELOADER ──────────────────────────────────────────────
function initPreloader() {
    const loader   = document.getElementById('page-loader');
    const progress = document.querySelector('.loader-progress');
    const logo     = document.querySelector('.loader-logo');
    
    // Si el loader no existe en el HTML, inicializamos el resto directamente
    if (!loader) { initHero(); initScrollAnimations(); return; }

    const tl = gsap.timeline({
        onComplete: () => {
            loader.style.pointerEvents = 'none';
            initHero();
            initScrollAnimations();
            initFrameSequence(); // Iniciamos la secuencia al terminar el loader
        }
    });

    if (progress) {
        tl.to(progress, { width: '100%', duration: 1.4, ease: 'power2.inOut' });
    }
    if (logo) {
        tl.to(logo, { opacity: 0, y: -20, duration: 0.4, ease: 'power2.in' }, '-=0.2');
    }
    
    tl.to(loader, { yPercent: -100, duration: 0.9, ease: 'power4.inOut' });
}


// ── 4. HERO TIMELINE ──────────────────────────────────────────
function initHero() {
    const tl = gsap.timeline();

    // Palabras normales: fade + movimiento vertical
    tl.set('.hero-content', { opacity: 1 }); // Asegurar visibilidad
    
    // Animamos solo las palabras que NO tienen gradiente con movimiento vertical
    tl.from('.line .word:not(.gradient-text)', {
        yPercent: 100,
        autoAlpha: 0,
        duration: 1.2,
        stagger: 0.05,
        ease: 'expo.out',
    })
    // El texto con gradiente lo animamos por separado (principalmente opacidad)
    // para evitar el bug de background-clip: text + transforms
    .from('.word.gradient-text', {
        opacity: 0,
        duration: 1.2,
        ease: 'power3.out',
        clearProps: "all" // Limpia los estilos inline de GSAP al terminar para que el gradiente brille
    }, '<0.35')
    .to('.hero-subtext', { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, '-=0.4')
    .to('.hero-btns',    { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, '-=0.3')
    .to('.hero-stats',   { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }, '-=0.3')
    .to('.scroll-indicator', { opacity: 1, duration: 0.5 }, '-=0.1');

    // Contadores animados
    document.querySelectorAll('.stat-num').forEach(el => {
        const target = parseInt(el.dataset.target, 10);
        gsap.to(el, {
            innerText: target,
            duration: 2,
            delay: 0.9,
            ease: 'power2.out',
            snap: { innerText: 1 },
            onUpdate() { el.textContent = Math.round(parseFloat(el.textContent)); }
        });
    });
}


// ── 5. SCROLL ANIMATIONS ─────────────────────────────────────
function initScrollAnimations() {

    // NAVBAR — cambia de estado al hacer scroll
    const nav = document.getElementById('navbar');
    ScrollTrigger.create({
        start: 'top -50',
        onEnter: () => nav.classList.add('scrolled'),
        onLeaveBack: () => nav.classList.remove('scrolled'),
        onUpdate: (self) => {
            // Asegurar que si hay un refresh, el estado sea correcto
            if (self.scroll() > 50) nav.classList.add('scrolled');
        }
    });

    // SERVICES — cards entran escalonadas con leve rotación
    gsap.from('.service-card', {
        scrollTrigger: { trigger: '#servicios', start: 'top 75%', toggleActions: 'play none none none' },
        y: 60,
        opacity: 0,
        rotateX: 8,
        duration: 0.9,
        stagger: 0.12,
        ease: 'power3.out',
    });

    gsap.from('#servicios .section-header', {
        scrollTrigger: { trigger: '#servicios', start: 'top 80%' },
        y: 40, opacity: 0, duration: 0.8, ease: 'power3.out',
    });

    // LOGICA TOGGLE PRICING
    const pricingSwitch = document.getElementById('pricing-switch');
    if (pricingSwitch) {
        pricingSwitch.addEventListener('change', function() {
            const isMonthly = this.checked;
            const prices = document.querySelectorAll('.price-value');
            const periods = document.querySelectorAll('.period');
            const setupFees = document.querySelectorAll('.setup-fee');

            prices.forEach(price => {
                const currentVal = parseFloat(price.innerText.replace(/\./g, '')) || 0;
                const targetVal = parseFloat((isMonthly ? price.dataset.monthly : price.dataset.single).replace(/\./g, '')) || 0;
                
                const obj = { value: currentVal };
                gsap.to(obj, {
                    value: targetVal,
                    duration: 0.8,
                    ease: "power2.out",
                    onUpdate: () => {
                        price.innerText = Math.round(obj.value).toLocaleString('de-DE');
                    }
                });
            });

            periods.forEach(period => {
                gsap.to(period, {
                    opacity: 0,
                    duration: 0.2,
                    onComplete: () => {
                        period.innerText = isMonthly ? "/ mes" : "/ único";
                        gsap.to(period, { opacity: 1, duration: 0.2 });
                    }
                });
            });

            setupFees.forEach(fee => {
                if (isMonthly) {
                    fee.style.display = 'block';
                    gsap.to(fee, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" });
                } else {
                    gsap.to(fee, { opacity: 0, y: -5, duration: 0.3, onComplete: () => fee.style.display = 'none' });
                }
            });
        });
    }

    // PRICING — cards
    gsap.from('#pricing .section-header', {
        scrollTrigger: { trigger: '#pricing', start: 'top 80%' },
        y: 40, opacity: 0, duration: 0.8, ease: 'power3.out',
    });

    gsap.from('.price-card', {
        scrollTrigger: { trigger: '#pricing', start: 'top 75%', toggleActions: 'play none none none' },
        y: 60,
        opacity: 0,
        duration: 0.9,
        stagger: 0.15,
        ease: 'power3.out',
    });
    // FOOTER
    gsap.from('.footer-brand, .footer-socials, .copy', {
        scrollTrigger: { trigger: '.footer', start: 'top 90%' },
        y: 30, opacity: 0, duration: 0.7, stagger: 0.1, ease: 'power3.out',
    });
}

// ── 5.1 CANVASS SCROLL SEQUENCE (NIVEL SENIOR) ───────────────
function initFrameSequence() {
    const canvas = document.getElementById("frame-sequence");
    if (!canvas) return;
    const context = canvas.getContext("2d");

    const setCanvasSize = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        render();
    };

    const frameCount = 120;
    const currentFrame = index => `/static/frames_jr/frame_${(index + 1).toString().padStart(4, '0')}.webp`;

    const images = [];
    const sequence = { frame: 0 };

    // Precarga de imágenes
    for (let i = 0; i < frameCount; i++) {
        const img = new Image();
        img.src = currentFrame(i);
        images.push(img);
    }

    // Animación con ScrollTrigger
    gsap.to(sequence, {
        frame: frameCount - 1,
        snap: "frame",
        ease: "none",
        scrollTrigger: {
            trigger: "body",
            start: "top top",
            end: "bottom bottom",
            scrub: 2.5 // Aumentado para dar mayor profundidad y duración al movimiento
        },
        onUpdate: render
    });

    images[0].onload = setCanvasSize;
    window.addEventListener('resize', setCanvasSize);

    function render() {
        context.clearRect(0, 0, canvas.width, canvas.height);
        const img = images[sequence.frame];
        if (!img || !img.complete) return;

        // Ratio original de tus frames
        const imgWidth = 1920; 
        const imgHeight = 1080;
        const imgRatio = imgWidth / imgHeight;
        const canvasRatio = canvas.width / canvas.height;
        
        let drawWidth, drawHeight, x, y;

        // Lógica similar a "object-fit: cover"
        if (canvasRatio > imgRatio) {
            drawWidth = canvas.width;
            drawHeight = canvas.width / imgRatio;
            x = 0;
            y = (canvas.height - drawHeight) / 2;
        } else {
            drawHeight = canvas.height;
            drawWidth = canvas.height * imgRatio;
            x = (canvas.width - drawWidth) / 2;
            y = 0;
        }
        context.drawImage(img, x, y, drawWidth, drawHeight);
    }
}


// ── 6. MOBILE MENU ───────────────────────────────────────────
const toggle   = document.getElementById('nav-toggle');
const navLinks = document.getElementById('nav-links');
const spans    = toggle ? toggle.querySelectorAll('span') : [];

function toggleMenu(forceClose = false) {
    if (!navLinks) return;
    
    const isOpen = forceClose ? false : !navLinks.classList.contains('open');
    navLinks.classList.toggle('open', isOpen);

    if (spans.length >= 3) {
        gsap.to(spans[0], { rotate: isOpen ? 45 : 0, y: isOpen ? 8 : 0, duration: 0.3 });
        gsap.to(spans[1], { opacity: isOpen ? 0 : 1, x: isOpen ? 20 : 0, duration: 0.3 });
        gsap.to(spans[2], { rotate: isOpen ? -45 : 0, y: isOpen ? -8 : 0, duration: 0.3 });
    }

    if (isOpen) {
        gsap.fromTo(navLinks.querySelectorAll('a'), 
            { y: 30, opacity: 0 },
            { y: 0, opacity: 1, stagger: 0.08, duration: 0.5, ease: 'power3.out', overwrite: true }
        );
    }
}

if (toggle) {
    toggle.addEventListener('click', () => toggleMenu());

    // Cerrar al hacer click en cualquier link
    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => toggleMenu(true));
    });

    // Cerrar automáticamente al hacer scroll si el menú está abierto
    window.addEventListener('scroll', () => {
        if (navLinks.classList.contains('open')) toggleMenu(true);
    });
}


// ── INIT ─────────────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', initPreloader);

// Fail-safe: Si el preloader no se ha ido en 4 segundos, forzar su salida
setTimeout(() => {
    const loader = document.getElementById('page-loader');
    if (loader && loader.style.pointerEvents !== 'none') {
        console.log("Forzando salida del preloader...");
        gsap.to(loader, { 
            yPercent: -100, 
            duration: 0.9, 
            ease: 'power4.inOut',
            onComplete: () => { loader.style.pointerEvents = 'none'; initHero(); initScrollAnimations(); }
        });
    }
}, 4000);