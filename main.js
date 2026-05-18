// CURSOR
const cur = document.getElementById('cursor'), trail = document.getElementById('cursor-trail');
let mx = 0, my = 0;
document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cur.style.left = mx + 'px'; cur.style.top = my + 'px';
    trail.style.left = mx + 'px'; trail.style.top = my + 'px';
});
document.querySelectorAll('a,button').forEach(el => {
    el.addEventListener('mouseenter', () => { cur.style.transform = 'rotate(45deg) translate(-50%,-50%) scale(2)'; cur.style.opacity = '0.5' });
    el.addEventListener('mouseleave', () => { cur.style.transform = 'rotate(45deg) translate(-50%,-50%) scale(1)'; cur.style.opacity = '1' });
});

// NAV SCROLL
const navEl = document.getElementById('nav');
window.addEventListener('scroll', () => navEl.classList.toggle('scrolled', scrollY > 60));

// HERO CANVAS — Core Convergence
(function () {
    const c = document.getElementById('hero-canvas');
    const ctx = c.getContext('2d');
    function resize() {
        c.width = c.parentElement.offsetWidth || innerWidth;
        c.height = c.parentElement.offsetHeight || innerHeight;
    }
    resize(); window.addEventListener('resize', resize);

    const logoImg = new Image();
    logoImg.src = 'Images/Mark.png';

    let mouse = { x: -1000, y: -1000, radius: 120 };

    class P {
        constructor() { this.init() }
        init() {
            const side = Math.random() > 0.5 ? 'T' : 'B';
            this.side = side;
            if (side === 'T') {
                this.x = Math.random() * c.width;
                this.y = -20 - Math.random() * 80;
            } else {
                this.x = Math.random() * c.width;
                this.y = c.height + 20 + Math.random() * 80;
            }
            this.sx = this.x; this.sy = this.y;
            const boxW = 80, boxH = 80;
            this.tx = c.width / 2 + (Math.random() - 0.5) * boxW * 0.8;
            if (this.side === 'T') {
                this.ty = c.height / 2 - boxH / 2;
            } else {
                this.ty = c.height / 2 + boxH / 2;
            }
            this.p = Math.random();
            this.sp = 0.002 + Math.random() * 0.0025;
            this.sz = 0.8 + Math.random() * 1.4;
            this.trail = [];
            this.tlen = 6 + Math.floor(Math.random() * 6);
        }
        step() {
            this.p += this.sp;
            if (this.p >= 1) { this.init(); this.p = 0; return }
            const t = this.p, e = t < .5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
            this.trail.push({ x: this.x, y: this.y });
            if (this.trail.length > this.tlen) this.trail.shift();

            let bx = this.sx + (this.tx - this.sx) * e;
            let by = this.sy + (this.ty - this.sy) * e;

            this.x = bx;
            this.y = by;
        }
        draw(ctx) {
            const a = this.p < .08 ? this.p / .08 : this.p > .8 ? (1 - this.p) / .2 : 1;
            const col = this.side === 'T' ? `rgba(86,72,216,` : `rgba(23,206,184,`;
            for (let i = 0; i < this.trail.length; i++) {
                const f = i / this.trail.length;
                ctx.beginPath(); ctx.arc(this.trail[i].x, this.trail[i].y, this.sz * f * .7, 0, Math.PI * 2);
                ctx.fillStyle = col + a * f * .35 + ')'; ctx.fill();
            }
            ctx.beginPath(); ctx.arc(this.x, this.y, this.sz, 0, Math.PI * 2);
            ctx.fillStyle = col + a * .85 + ')'; ctx.fill();
            ctx.beginPath(); ctx.arc(this.x, this.y, this.sz * 3.5, 0, Math.PI * 2);
            ctx.fillStyle = col + a * .07 + ')'; ctx.fill();
        }
    }

    const PS = []; for (let i = 0; i < 200; i++) { const p = new P(); p.p = Math.random(); PS.push(p) }

    let lo = 0;
    function drawLines() {
        const w = c.width, h = c.height;
        lo = (lo + 0.25) % 60;
        ctx.save(); ctx.globalAlpha = 0.025; ctx.strokeStyle = '#5648D8'; ctx.lineWidth = 1;
        for (let i = -h; i < w + h; i += 60) { ctx.beginPath(); ctx.moveTo(i + lo, 0); ctx.lineTo(i + lo + h, h); ctx.stroke() }
        ctx.restore();
    }

    function drawCore() {
        let cx = c.width / 2, cy = c.height / 2;
        let pX = 0, pY = 0;
        if (mouse.x !== -1000) {
            pX = (mouse.x - cx) * 0.04;
            pY = (mouse.y - cy) * 0.04;
        }

        ctx.save();
        ctx.translate(cx + pX, cy + pY);

        // Draw logo
        if (logoImg.complete && logoImg.naturalWidth !== 0) {
            const lw = 140;
            const lh = 140 * (logoImg.naturalHeight / logoImg.naturalWidth);

            // 1. Drop shadow for depth
            ctx.shadowColor = 'rgba(86,72,216,0.5)';
            ctx.shadowBlur = 30;
            ctx.shadowOffsetY = 10;

            ctx.drawImage(logoImg, -lw / 2, -lh / 2, lw, lh);

            // 2. Glass glossy reflection overlay
            ctx.shadowBlur = 0;
            ctx.shadowOffsetY = 0;
            ctx.globalCompositeOperation = 'source-atop';

            let grad = ctx.createLinearGradient(-lw / 2, -lh / 2, lw / 2, lh / 2);
            grad.addColorStop(0, 'rgba(255, 255, 255, 0.4)');
            grad.addColorStop(0.3, 'rgba(255, 255, 255, 0.05)');
            grad.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
            grad.addColorStop(1, 'rgba(255, 255, 255, 0.1)');

            ctx.fillStyle = grad;
            ctx.fillRect(-lw / 2, -lh / 2, lw, lh);

            ctx.globalCompositeOperation = 'source-over';
        }

        ctx.restore();
    }

    function frame() {
        ctx.clearRect(0, 0, c.width, c.height);
        drawLines();
        PS.forEach(p => { p.step(); p.draw(ctx) });
        drawCore();
        requestAnimationFrame(frame);
    }
    frame();
})();

// CTA CANVAS — convergence lines
(function () {
    const c = document.getElementById('cta-canvas');
    const ctx = c.getContext('2d');
    function resize() { c.width = c.parentElement.offsetWidth; c.height = c.parentElement.offsetHeight }
    resize(); window.addEventListener('resize', resize);
    let t = 0;
    function frame() {
        ctx.clearRect(0, 0, c.width, c.height);
        const cx = c.width / 2, cy = c.height / 2;
        t += 0.005;
        const angles = [0, Math.PI / 4, Math.PI / 2, 3 * Math.PI / 4, Math.PI, 5 * Math.PI / 4, 3 * Math.PI / 2, 7 * Math.PI / 4];
        const len = Math.max(c.width, c.height);
        angles.forEach((a, i) => {
            const phase = (t + i * .3) % 1;
            const end = { x: cx + Math.cos(a) * len, y: cy + Math.sin(a) * len };
            const sx = cx + Math.cos(a) * len * (1 - phase); const sy = cy + Math.sin(a) * len * (1 - phase);
            const ex = cx + Math.cos(a) * len * Math.max(0, 1 - phase - .05); const ey = cy + Math.sin(a) * len * Math.max(0, 1 - phase - .05);
            const col = i % 2 === 0 ? 'rgba(86,72,216,' : 'rgba(23,206,184,';
            ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey);
            ctx.strokeStyle = col + '0.3)'; ctx.lineWidth = 1; ctx.stroke();
        });
        const S = 12;
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.PI / 4);
        ctx.fillStyle = 'rgba(23,206,184,0.15)'; ctx.fillRect(-S / 2, -S / 2, S, S);
        ctx.strokeStyle = 'rgba(86,72,216,0.4)'; ctx.lineWidth = 1; ctx.strokeRect(-S / 2, -S / 2, S, S);
        ctx.restore();
        requestAnimationFrame(frame);
    }
    frame();
})();

// INTERSECTION OBSERVER
const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('in') })
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal').forEach(el => obs.observe(el));

// VALUE LADDER INTERACTION & CANVAS
(function () {
    const boxes = document.querySelectorAll('.vl-box');
    let activeIndex = 0;

    boxes.forEach(box => {
        box.addEventListener('mouseenter', () => {
            boxes.forEach(b => b.classList.remove('active'));
            box.classList.add('active');
            activeIndex = parseInt(box.getAttribute('data-index'));
        });
    });

    const c = document.getElementById('vl-canvas');
    if (!c) return;
    const ctx = c.getContext('2d');
    function resize() {
        c.width = c.parentElement.offsetWidth || innerWidth / 2;
        c.height = c.parentElement.offsetHeight || 600;
    }
    resize(); window.addEventListener('resize', resize);

    const particles = [];
    const numParticles = 600;
    for (let i = 0; i < numParticles; i++) {
        let shapes = [];

        // Shape 0: Sphere
        const phi = Math.acos(1 - 2 * (i + 0.5) / numParticles);
        const theta = Math.PI * (1 + Math.pow(5, 0.5)) * i;
        shapes.push({
            x: Math.cos(theta) * Math.sin(phi),
            y: Math.sin(theta) * Math.sin(phi),
            z: Math.cos(phi)
        });

        // Shape 1: Data Terrain / Wave
        let row = Math.floor(i / 24);
        let col = i % 24;
        let nx = (col / 23) * 2 - 1;
        let nz = (row / 24) * 2 - 1;
        let ny = Math.sin(nx * 5) * Math.cos(nz * 5) * 0.3;
        shapes.push({ x: nx, y: ny, z: nz });

        // Shape 2: Cube
        let face = Math.floor(i / 100);
        let idx = i % 100;
        let fx = (idx % 10) / 9 * 2 - 1;
        let fy = Math.floor(idx / 10) / 9 * 2 - 1;
        let cx = 0, cy = 0, cz = 0;
        if (face === 0) { cx = fx; cy = fy; cz = 1; }
        else if (face === 1) { cx = fx; cy = fy; cz = -1; }
        else if (face === 2) { cx = fx; cy = 1; cz = fy; }
        else if (face === 3) { cx = fx; cy = -1; cz = fy; }
        else if (face === 4) { cx = 1; cy = fx; cz = fy; }
        else { cx = -1; cy = fx; cz = fy; }
        shapes.push({ x: cx, y: cy, z: cz });

        // Shape 3: Double Helix
        let t = i / numParticles;
        let angle = t * Math.PI * 10;
        let hR = 0.5;
        let hx = Math.cos(angle) * hR;
        let hz = Math.sin(angle) * hR;
        let hy = t * 2 - 1;
        if (i % 2 === 0) {
            hx = Math.cos(angle + Math.PI) * hR;
            hz = Math.sin(angle + Math.PI) * hR;
        }
        shapes.push({ x: hx, y: hy, z: hz });

        // Shape 4: Torus
        let tRow = Math.floor(i / 30);
        let tCol = i % 30;
        let u = (tCol / 30) * Math.PI * 2;
        let v = (tRow / 20) * Math.PI * 2;
        let R = 0.7;
        let r = 0.3;
        shapes.push({
            x: (R + r * Math.cos(v)) * Math.cos(u),
            y: (R + r * Math.cos(v)) * Math.sin(u),
            z: r * Math.sin(v)
        });

        particles.push({
            shapes: shapes,
            cx: shapes[0].x,
            cy: shapes[0].y,
            cz: shapes[0].z
        });
    }

    let angleX = 0;
    let angleY = 0;
    let currentSpeedX = 0.002;
    let currentSpeedY = 0.004;

    function frame() {
        ctx.clearRect(0, 0, c.width, c.height);

        const cx = c.width / 2;
        const cy = c.height / 2;
        const radius = Math.min(cx, cy) * 0.75;

        // Target speeds based on active index
        let targetSpeedX = 0.001 + (activeIndex * 0.0015);
        let targetSpeedY = 0.003 - (activeIndex * 0.001);

        currentSpeedX += (targetSpeedX - currentSpeedX) * 0.05;
        currentSpeedY += (targetSpeedY - currentSpeedY) * 0.05;

        angleX += currentSpeedX;
        angleY += currentSpeedY;

        // Color interpolation
        const colRatio = activeIndex / 4;
        const r = Math.round(86 + (23 - 86) * colRatio);
        const g = Math.round(72 + (206 - 72) * colRatio);
        const b = Math.round(216 + (184 - 216) * colRatio);

        particles.forEach((p, i) => {
            // Lerp to target shape
            const target = p.shapes[activeIndex];
            p.cx += (target.x - p.cx) * 0.05;
            p.cy += (target.y - p.cy) * 0.05;
            p.cz += (target.z - p.cz) * 0.05;

            const bx = p.cx;
            const by = p.cy;
            const bz = p.cz;

            // Rotate Y
            let x1 = bx * Math.cos(angleY) - bz * Math.sin(angleY);
            let z1 = bx * Math.sin(angleY) + bz * Math.cos(angleY);

            // Rotate X
            let y2 = by * Math.cos(angleX) - z1 * Math.sin(angleX);
            let z2 = by * Math.sin(angleX) + z1 * Math.cos(angleX);

            // Project
            const fov = 250;
            const scale = fov / (fov + z2 * 100);
            const px = cx + x1 * radius * scale;
            const py = cy + y2 * radius * scale;

            const alpha = Math.max(0.05, (z2 + 1) / 2);
            const size = Math.max(0.4, 1.4 * scale * (z2 + 1.2));

            ctx.beginPath();
            ctx.arc(px, py, size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
            ctx.fill();
        });

        requestAnimationFrame(frame);
    }
    frame();
})();

// PLATFORM SLIDER INTERACTION
(function () {
    const tabs = document.querySelectorAll('.plat-tab');
    const nameEl = document.getElementById('plat-slide-name');
    const bodyEl = document.getElementById('plat-slide-body');
    const prevBtn = document.querySelector('.plat-nav-buttons .prev');
    const nextBtn = document.querySelector('.plat-nav-buttons .next');
    const imgWrapper = document.querySelector('.plat-image-wrapper');

    const slidesData = [
        {
            num: "01 — Interface",
            name: "Altiaris Pulse",
            body: "A unified copilot interface that allows teams to monitor performance, interact with decisions, and guide outcomes across the enterprise."
        },
        {
            num: "02 — Automation",
            name: "Agent Layer",
            body: "Domain-specific agents continuously monitor KPIs and drive actions across workflows such as optimization, engagement, and process improvement."
        },
        {
            num: "03 — Business Logic",
            name: "Enterprise Intelligence Layer",
            body: "Connects core business functions, from finance, sales, HR, and procurement to customer experience, ensuring decisions are aligned across the organization."
        },
        {
            num: "04 — Foundation",
            name: "Altiaris Core",
            body: "Combines real-time, batch, and event-driven data into a single intelligence foundation that supports reporting, insights, and digital twins."
        },
        {
            num: "05 — Connectivity",
            name: "Altiaris Connect",
            body: "Connects enterprise systems (SAP, CRM), operational systems (MES, SCADA), and third-party applications, ensuring seamless data flow and execution."
        },
        {
            num: "06 — Vertical",
            name: "Industry Extensions Layer",
            body: "Adds domain-specific models, semantics, and workflows tailored to industries like manufacturing, BFSI, and healthcare."
        },
        {
            num: "07 — Security",
            name: "Embedded Security & Governance",
            body: "Ensures all data, decisions, and actions are secure, compliant, and fully auditable."
        }
    ];

    let currentSlide = 0;

    function updateSlide(index) {
        if (index < 0 || index >= slidesData.length) return;
        currentSlide = index;

        // Apply smooth transition opacity fade to text and image
        nameEl.style.opacity = 0;
        nameEl.style.transform = 'translateY(10px)';
        bodyEl.style.opacity = 0;
        bodyEl.style.transform = 'translateY(10px)';
        imgWrapper.style.opacity = 0.5;
        imgWrapper.style.transform = 'scale(0.98)';

        setTimeout(() => {
            const data = slidesData[currentSlide];
            nameEl.textContent = data.name;
            bodyEl.textContent = data.body;

            // Update active states
            tabs.forEach((tab, i) => {
                if (i === currentSlide) {
                    tab.classList.add('active');
                } else {
                    tab.classList.remove('active');
                }
            });

            // Fade in again
            nameEl.style.opacity = 1;
            nameEl.style.transform = 'translateY(0)';
            bodyEl.style.opacity = 1;
            bodyEl.style.transform = 'translateY(0)';
            imgWrapper.style.opacity = 1;
            imgWrapper.style.transform = 'scale(1)';
        }, 200);
    }

    // Tab clicks
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const index = parseInt(tab.getAttribute('data-index'));
            updateSlide(index);
        });
    });

    // Prev/Next Navigation
    prevBtn.addEventListener('click', () => {
        let index = currentSlide - 1;
        if (index < 0) index = slidesData.length - 1;
        updateSlide(index);
    });

    nextBtn.addEventListener('click', () => {
        let index = currentSlide + 1;
        if (index >= slidesData.length) index = 0;
        updateSlide(index);
    });
})();

// PERSONAS SCROLL & CANVAS ANIMATION
(function () {
    const section = document.querySelector('.personas-scroll-container');
    if (!section) return;
    const texts = document.querySelectorAll('.persona-text');
    const titles = document.querySelectorAll('.persona-title-block');
    const total = texts.length;
    let activeIndex = 0;

    let targetProgress = 0;
    let smoothProgress = 0;

    window.addEventListener('scroll', () => {
        const rect = section.getBoundingClientRect();
        const start = rect.top;
        const scrollDistance = rect.height - window.innerHeight;

        if (start > 0) {
            targetProgress = 0;
            return;
        }
        if (start < -scrollDistance) {
            targetProgress = 1;
            return;
        }

        targetProgress = Math.abs(start) / scrollDistance;
    });

    function updateScroll() {
        smoothProgress += (targetProgress - smoothProgress) * 0.08;

        let index = Math.floor(smoothProgress * total);
        if (index >= total) index = total - 1;
        if (index < 0) index = 0;

        if (index !== activeIndex) {
            texts[activeIndex].classList.remove('active');
            titles[activeIndex].classList.remove('active');
            activeIndex = index;
            texts[activeIndex].classList.add('active');
            titles[activeIndex].classList.add('active');

            morphParticles(activeIndex);
        }
        requestAnimationFrame(updateScroll);
    }
    updateScroll();

    const canvas = document.getElementById('persona-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let width, height;

    function resize() {
        width = canvas.width = canvas.parentElement.offsetWidth;
        height = canvas.height = canvas.parentElement.offsetHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    const PARTICLE_COUNT = 3000;
    let particles = [];

    class Particle {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.tx = this.x;
            this.ty = this.y;
            this.vx = 0;
            this.vy = 0;
            this.baseSize = Math.random() * 0.7 + 0.3;
            this.size = this.baseSize;
            this.color = 'rgba(23, 206, 184, 0.8)';
            this.angle = Math.random() * Math.PI * 2;
            this.speed = Math.random() * 0.5 + 0.1;
            this.scatterTimer = 0;
        }

        update() {
            if (this.scatterTimer > 0) {
                this.x += (Math.random() - 0.5) * 15;
                this.y += (Math.random() - 0.5) * 15;
                this.scatterTimer--;
            } else {
                const dx = this.tx - this.x;
                const dy = this.ty - this.y;
                this.vx += dx * 0.04;
                this.vy += dy * 0.04;
                this.vx *= 0.8;
                this.vy *= 0.8;

                this.x += Math.cos(this.angle) * this.speed;
                this.y += Math.sin(this.angle) * this.speed;
                this.angle += 0.02;

                this.x += this.vx;
                this.y += this.vy;
            }
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.fill();
        }
    }

    for (let i = 0; i < PARTICLE_COUNT; i++) {
        particles.push(new Particle());
    }

    function getSilhouetteTargets(index) {
        const osCanvas = document.createElement('canvas');
        osCanvas.width = width;
        osCanvas.height = height;
        const osCtx = osCanvas.getContext('2d');

        const cx = width / 2;
        
        // PADDING & CENTERING MATH:
        // Canvas height is 600px. The total drawn humanoid height is ~512px:
        // (Head: 72px) + (Neck space: 20px) + (Torso: 180px) + (Legs: 240px) = 512px.
        // To center it perfectly, we leave exactly 44px of padding at the top and bottom:
        // Top bounding limit: y = 44px
        // Bottom bounding limit: y = 556px
        // Midpoint of the figure is at: cy + 92px.
        // Setting cy = height / 2 - 92 centers the figure mathematically inside the 600px frame.
        const cy = height / 2 - 92;

        osCtx.fillStyle = '#fff';

        // BASE ANATOMICAL DIMENSIONS (scaled to fill 600px height beautifully):
        let headSize = 36;          // Radius of the head (approx 72px total head diameter)
        let shoulderWidth = 180;    // Width of the shoulders/upper torso
        let torsoHeight = 180;      // Height of the chest/body segment
        let legHeight = 240;        // Height of the leg rectangles

        // Persona-specific modifier alterations:
        if (index === 1) shoulderWidth = 220; // CTO has wider shoulders/presence
        if (index === 2) headSize = 30;       // COO has slightly narrower head
        if (index === 3) torsoHeight = 150;   // Chief Data & AI Officer torso adjustment
        if (index === 5) shoulderWidth = 230; // Manufacturing head has robust presence

        // 1. DRAW HEAD (centered at cx, spaced 20px above torso)
        osCtx.beginPath();
        osCtx.arc(cx, cy - torsoHeight / 2 - headSize - 20, headSize, 0, Math.PI * 2);
        osCtx.fill();

        // 2. DRAW TORSO (trapezoidal torso shape)
        osCtx.beginPath();
        osCtx.moveTo(cx - shoulderWidth / 2, cy - torsoHeight / 2);
        osCtx.lineTo(cx + shoulderWidth / 2, cy - torsoHeight / 2);
        osCtx.lineTo(cx + shoulderWidth / 2 - 25, cy + torsoHeight / 2);
        osCtx.lineTo(cx - shoulderWidth / 2 + 25, cy + torsoHeight / 2);
        osCtx.fill();

        // 3. DRAW LEGS (symmetric wide leg rectangles)
        osCtx.fillRect(cx - 50, cy + torsoHeight / 2, 34, legHeight);
        osCtx.fillRect(cx + 16, cy + torsoHeight / 2, 34, legHeight);

        // 4. DRAW ACCESSORIES (interactive halo/orb elements around personas)
        if (index === 1) {
            // CTO: Ring of high-tech connectivity
            osCtx.beginPath();
            osCtx.arc(cx, cy, 140, 0, Math.PI * 2);
            osCtx.lineWidth = 8;
            osCtx.strokeStyle = '#fff';
            osCtx.stroke();
        }
        if (index === 3) {
            // CDAIO: Glowing AI orbit particle source
            osCtx.beginPath();
            osCtx.arc(cx + 120, cy, 50, 0, Math.PI * 2);
            osCtx.fill();
        }
        if (index === 4) {
            // CRO: Shield of safety and risk management
            osCtx.beginPath();
            osCtx.moveTo(cx - 140, cy - 60);
            osCtx.lineTo(cx + 140, cy - 60);
            osCtx.lineTo(cx, cy + 180);
            osCtx.fill();
        }

        const imgData = osCtx.getImageData(0, 0, width, height).data;
        let targets = [];
        for (let y = 0; y < height; y += 4) {
            for (let x = 0; x < width; x += 4) {
                const alpha = imgData[(y * width + x) * 4 + 3];
                if (alpha > 128) {
                    targets.push({ x, y });
                }
            }
        }

        targets.sort(() => Math.random() - 0.5);
        return targets;
    }

    const colors = [
        'rgba(23, 206, 184, 0.8)', // 0: CEO (Cyan)
        'rgba(86, 72, 216, 0.8)',  // 1: CTO (Purple)
        'rgba(23, 206, 184, 0.8)', // 2: COO (Cyan)
        'rgba(86, 72, 216, 0.8)',  // 3: CDAIO (Purple)
        'rgba(23, 206, 184, 0.8)', // 4: CRO (Cyan)
        'rgba(86, 72, 216, 0.8)'   // 5: Mfg (Purple)
    ];

    let currentTargets = [];

    function morphParticles(index) {
        currentTargets = getSilhouetteTargets(index);
        const color = colors[index];

        particles.forEach((p, i) => {
            if (currentTargets.length > 0) {
                const target = currentTargets[i % currentTargets.length];
                p.tx = target.x;
                p.ty = target.y;
            }
            p.color = color;
            p.scatterTimer = 15 + Math.random() * 20;
        });
    }

    function animate() {
        ctx.clearRect(0, 0, width, height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        requestAnimationFrame(animate);
    }

    setTimeout(() => morphParticles(0), 100);
    animate();

})();

// PERSONAS OPTION 2: THE ROTATING WHEEL
(function () {
    const section = document.querySelector('.personas-scroll-container-opt2');
    if (!section) return;
    const texts = document.querySelectorAll('.persona-text-opt2');
    const wheel = document.querySelector('.personas-wheel');
    const nodes = document.querySelectorAll('.wheel-node');
    const total = texts.length;
    let activeIndex = 0;

    let targetProgress = 0;
    let smoothProgress = 0;

    // Track scroll positions for Option 2
    window.addEventListener('scroll', () => {
        const rect = section.getBoundingClientRect();
        const start = rect.top;
        const scrollDistance = rect.height - window.innerHeight;

        if (start > 0) {
            targetProgress = 0;
            return;
        }
        if (start < -scrollDistance) {
            targetProgress = 1;
            return;
        }

        targetProgress = Math.abs(start) / scrollDistance;
    });

    // Lerp-smooth progress update loop specifically for wheel rotations
    function updateScroll() {
        smoothProgress += (targetProgress - smoothProgress) * 0.08;

        // Rotation is progress * -360 degrees
        const rotation = smoothProgress * -360;
        
        // Feed the rotation value directly into CSS custom variables
        wheel.style.setProperty('--rotation', rotation);

        // Map scroll percentage directly to index (0-5)
        let index = Math.floor(smoothProgress * total);
        if (index >= total) index = total - 1;
        if (index < 0) index = 0;

        if (index !== activeIndex) {
            // Swap active classes for both labels and left descriptive texts
            texts[activeIndex].classList.remove('active');
            nodes[activeIndex].classList.remove('active');
            
            activeIndex = index;
            
            texts[activeIndex].classList.add('active');
            nodes[activeIndex].classList.add('active');
        }
        requestAnimationFrame(updateScroll);
    }
    updateScroll();

    // Click interactive nodes to automatically scroll and spin the wheel
    nodes.forEach((node) => {
        node.addEventListener('click', () => {
            const idx = parseInt(node.getAttribute('data-index'));
            const rect = section.getBoundingClientRect();
            const scrollDistance = rect.height - window.innerHeight;
            
            // Map index directly to target position with a slight threshold offset
            const targetFraction = idx / total + 0.05;
            const targetY = window.scrollY + rect.top + (targetFraction * scrollDistance);
            
            window.scrollTo({
                top: targetY,
                behavior: 'smooth'
            });
        });
    });
})();