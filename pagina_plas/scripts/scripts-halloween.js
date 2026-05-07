/**
 * ============================================================
 *  MODO HALLOWEEN — Portal Pastitec
 *  Archivo : scripts/scripts-halloween.js
 *
 *  Activar  → descomentar en index.html
 *  Desact.  → comentar   en index.html
 *
 *  ⚠ Completamente independiente de scripts.js.
 *     Sin murciélagos. Partículas circulares puras.
 *     IIFE → scope aislado, no contamina el namespace global.
 * ============================================================
 */

(function () {
    'use strict';

    /* ──────────────────────────────────────────────────────
       CONFIGURACIÓN CENTRALIZADA
       Modifica aquí sin tocar el código.
    ────────────────────────────────────────────────────── */
    const CFG = {

        /** Overlay oscuro — se crea como div dedicado */
        overlay: {
            id: 'halloween-overlay'
        },

        /** Niebla — contenedor con 3 franjas animadas */
        fog: {
            id    : 'halloween-fog',
            strips: 3               /* número de capas de niebla */
        },

        /** Capa trasera de partículas — detrás del contenido */
        back: {
            id         : 'halloween-particles-back',
            count      : 30,
            sizeMin    : 2,   sizeMax    : 6,     /* px */
            speedMin   : 16,  speedMax   : 30,    /* segundos */
            opacityMin : 0.12, opacityMax : 0.40,
            /* Paleta: naranja y morado Halloween */
            colors     : [
                'rgba(255,152,  0, 1)',
                'rgba(200,140,255, 1)',
                'rgba(255,180,  0, 1)',
                'rgba(160, 90,220, 1)'
            ]
        },

        /** Capa delantera de partículas — sobre el contenido */
        front: {
            id         : 'halloween-particles-front',
            count      : 20,
            sizeMin    : 3,   sizeMax    : 8,
            speedMin   : 10,  speedMax   : 20,
            opacityMin : 0.25, opacityMax : 0.60,
            colors     : [
                'rgba(255,152,  0, 1)',
                'rgba(220,160,255, 1)',
                'rgba(255,200, 50, 1)',
                'rgba(180,100,240, 1)'
            ]
        },

        /** Partículas dentro del splash screen */
        splash: {
            id         : 'halloween-splash-particles',
            count      : 18,
            sizeMin    : 2,   sizeMax    : 5,
            speedMin   : 6,   speedMax   : 13,
            opacityMin : 0.18, opacityMax : 0.55,
            colors     : [
                'rgba(255,152, 0, 1)',
                'rgba(200,140,255,1)',
                'rgba(255,180, 0, 1)'
            ]
        },

        /** Texto del splash */
        splashMsg: {
            tag: '🎃 Modo Halloween',
            sub: 'Cargando aplicativos...'
        }
    };

    /* ──────────────────────────────────────────────────────
       UTILIDADES
    ────────────────────────────────────────────────────── */

    /** Número aleatorio float entre min y max */
    const rand = (min, max) => Math.random() * (max - min) + min;

    /** Elemento aleatorio de un array */
    const pick = arr => arr[Math.floor(Math.random() * arr.length)];

    /* ──────────────────────────────────────────────────────
       1. OVERLAY OSCURO
    ────────────────────────────────────────────────────── */

    const createOverlay = () => {
        if (document.getElementById(CFG.overlay.id)) return;
        const el  = document.createElement('div');
        el.id     = CFG.overlay.id;
        document.body.insertBefore(el, document.body.firstChild);
    };

    /* ──────────────────────────────────────────────────────
       2. NIEBLA
       Crea el contenedor #halloween-fog con N franjas
       (.fog-strip). El CSS se encarga de animarlas.
    ────────────────────────────────────────────────────── */

    const createFog = () => {
        if (document.getElementById(CFG.fog.id)) return;
        const fog = document.createElement('div');
        fog.id    = CFG.fog.id;

        for (let i = 0; i < CFG.fog.strips; i++) {
            const strip       = document.createElement('div');
            strip.className   = 'fog-strip';
            fog.appendChild(strip);
        }

        document.body.insertBefore(fog, document.body.firstChild);
    };

    /* ──────────────────────────────────────────────────────
       3. PARTÍCULAS CIRCULARES
    ────────────────────────────────────────────────────── */

    /**
     * Crea una partícula circular con propiedades aleatorias.
     * El color viene de la paleta de la capa correspondiente.
     *
     * @param {object} cfg — referencia de configuración de capa
     * @returns {HTMLElement}
     */
    const createParticle = (cfg) => {
        const p      = document.createElement('div');
        p.className  = 'hw-particle';

        const size    = rand(cfg.sizeMin,    cfg.sizeMax);
        const speed   = rand(cfg.speedMin,   cfg.speedMax);
        // Delay negativo → distribuye las partículas en pantalla desde el frame 0
        const delay   = rand(-cfg.speedMax,  0);
        const left    = rand(0,              100);
        const opacity = rand(cfg.opacityMin, cfg.opacityMax);
        const color   = pick(cfg.colors);

        p.style.cssText = [
            `width:${size}px`,
            `height:${size}px`,
            `left:${left}%`,
            `opacity:${opacity}`,
            `background:${color}`,
            `animation-duration:${speed}s`,
            `animation-delay:${delay}s`
        ].join(';');

        return p;
    };

    /**
     * Construye una capa de partículas y la inserta en el
     * contenedor indicado (body por defecto).
     *
     * @param {object}      cfg    — configuración de la capa
     * @param {HTMLElement} parent — contenedor destino
     */
    const buildParticleLayer = (cfg, parent = document.body) => {
        if (document.getElementById(cfg.id)) return;  // evitar duplicados

        const layer    = document.createElement('div');
        layer.id       = cfg.id;
        const fragment = document.createDocumentFragment();

        for (let i = 0; i < cfg.count; i++) {
            fragment.appendChild(createParticle(cfg));
        }

        layer.appendChild(fragment);
        parent.insertBefore(layer, parent.firstChild);
    };

    /* ──────────────────────────────────────────────────────
       4. SPLASH SCREEN — partículas + mensaje
       El splash tiene z-index:9999. Se inyecta directamente
       dentro del elemento DOM para que todo quede contenido.
    ────────────────────────────────────────────────────── */

    const initSplashHalloween = () => {
        const splash = document.getElementById('splashScreen');
        if (!splash) return;

        // Partículas dentro del splash
        buildParticleLayer(CFG.splash, splash);

        // Mensaje temático
        const content = splash.querySelector('.splash-content');
        if (!content) return;

        // Evitar duplicados si el splash reaparece (timeout de inactividad)
        if (content.querySelector('.halloween-splash-msg')) return;

        const msg       = document.createElement('div');
        msg.className   = 'halloween-splash-msg';
        msg.innerHTML   = `
            <span class="hw-tag">${CFG.splashMsg.tag}</span>
            <span class="hw-sub">${CFG.splashMsg.sub}</span>
        `;

        // Insertar antes del botón "Empezar" para no romper el layout
        const btn = content.querySelector('#btnStart');
        btn ? content.insertBefore(msg, btn) : content.appendChild(msg);
    };

    /* ──────────────────────────────────────────────────────
       INICIALIZACIÓN
    ────────────────────────────────────────────────────── */

    const init = () => {
        createOverlay();                     // 1. Capa oscura de fondo
        createFog();                         // 2. Niebla animada
        buildParticleLayer(CFG.back);        // 3. Partículas traseras
        buildParticleLayer(CFG.front);       // 4. Partículas delanteras
        initSplashHalloween();               // 5. Splash screen temático
    };

    // Funciona con carga deferida y con script al final del <body>
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})(); // IIFE — scope completamente aislado
