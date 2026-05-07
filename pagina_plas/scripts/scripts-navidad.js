/**
 * ============================================================
 *  MODO NAVIDAD — Portal Pastitec
 *  Archivo : scripts/scripts-navidad.js
 *
 *  Activar  → descomentar en index.html
 *  Desact.  → comentar   en index.html
 *
 *  ⚠ Completamente independiente de scripts.js.
 *     IIFE → no contamina el scope global.
 *
 *  Modular: clonable para otros eventos corporativos.
 * ============================================================
 */

(function () {
    'use strict';

    /* ──────────────────────────────────────────────────────
       CONFIGURACIÓN CENTRALIZADA
       Modifica aquí sin tocar el código.
    ────────────────────────────────────────────────────── */
    const CFG = {

        /** Capa trasera — copos difusos detrás del contenido */
        back: {
            layerId    : 'snow-back',
            count      : 40,
            sizeMin    : 3,   sizeMax    : 7,
            speedMin   : 14,  speedMax   : 24,
            opacityMin : 0.20, opacityMax : 0.50
        },

        /** Capa delantera — copos nítidos sobre el contenido */
        front: {
            layerId    : 'snow-front',
            count      : 25,
            sizeMin    : 4,   sizeMax    : 10,
            speedMin   : 10,  speedMax   : 18,
            opacityMin : 0.50, opacityMax : 0.85
        },

        /** Nieve dentro del splash screen */
        splash: {
            layerId    : 'snow-splash',
            count      : 30,
            sizeMin    : 2,   sizeMax    : 7,
            speedMin   : 8,   speedMax   : 16,
            opacityMin : 0.25, opacityMax : 0.60
        },

        /** Mensaje navideño que se inyecta en el splash */
        splashMsg: {
            tag : '🎄 Temporada Navideña Plastitec',
            sub : 'Cargando aplicativos...'
        }
    };

    /* ──────────────────────────────────────────────────────
       UTILIDADES
    ────────────────────────────────────────────────────── */

    /** Número aleatorio float entre min y max */
    const rand = (min, max) => Math.random() * (max - min) + min;

    /**
     * Crea un único copo (<div class="snowflake">) con
     * propiedades aleatorias tomadas de la config de su capa.
     * @param {object} cfg — referencia a CFG.back / CFG.front / CFG.splash
     * @returns {HTMLElement}
     */
    const createFlake = (cfg) => {
        const flake = document.createElement('div');
        flake.className = 'snowflake';

        const size    = rand(cfg.sizeMin,    cfg.sizeMax);
        const speed   = rand(cfg.speedMin,   cfg.speedMax);
        const delay   = rand(-cfg.speedMax,  0);     // distribución inmediata
        const left    = rand(0,              100);   // posición horizontal %
        const opacity = rand(cfg.opacityMin, cfg.opacityMax);

        flake.style.cssText = [
            `width:${size}px`,
            `height:${size}px`,
            `left:${left}%`,
            `opacity:${opacity}`,
            `animation-name:snowfall`,
            `animation-duration:${speed}s`,
            `animation-delay:${delay}s`
        ].join(';');

        return flake;
    };

    /**
     * Construye una capa de nieve y la agrega al contenedor
     * indicado (body por defecto, o el splash screen).
     *
     * @param {object}      cfg       — config de la capa
     * @param {HTMLElement} [parent]  — contenedor destino (default: body)
     */
    const buildLayer = (cfg, parent = document.body) => {
        if (document.getElementById(cfg.layerId)) return; // evitar duplicados

        const layer    = document.createElement('div');
        layer.id       = cfg.layerId;
        const fragment = document.createDocumentFragment();

        for (let i = 0; i < cfg.count; i++) {
            fragment.appendChild(createFlake(cfg));
        }

        layer.appendChild(fragment);

        // Para body: insertamos al inicio para respetar stacking context
        if (parent === document.body) {
            parent.insertBefore(layer, parent.firstChild);
        } else {
            parent.insertBefore(layer, parent.firstChild);
        }
    };

    /* ──────────────────────────────────────────────────────
       SPLASH SCREEN — nieve + mensaje navideño
       El splash tiene z-index:9999. Inyectamos la capa
       directamente dentro del elemento #splashScreen para
       que los copos aparezcan dentro del overlay.
    ────────────────────────────────────────────────────── */

    const initSplashXmas = () => {
        const splash = document.getElementById('splashScreen');
        if (!splash) return;

        // 1. Capa de nieve dentro del splash
        buildLayer(CFG.splash, splash);

        // 2. Mensaje navideño — se inserta después del .splash-title
        //    y antes del .btn-start para no romper el layout.
        const splashContent = splash.querySelector('.splash-content');
        if (!splashContent) return;

        // Evitar duplicados si el splash reaparece (inactividad)
        if (splashContent.querySelector('.xmas-splash-msg')) return;

        const msg = document.createElement('div');
        msg.className = 'xmas-splash-msg';
        msg.innerHTML = `
            <span class="xmas-tag">${CFG.splashMsg.tag}</span>
            <span class="xmas-sub">${CFG.splashMsg.sub}</span>
        `;

        // Insertar justo antes del botón "Empezar"
        const btnStart = splashContent.querySelector('#btnStart');
        if (btnStart) {
            splashContent.insertBefore(msg, btnStart);
        } else {
            splashContent.appendChild(msg);
        }
    };

    /* ──────────────────────────────────────────────────────
       INICIALIZACIÓN
    ────────────────────────────────────────────────────── */

    const init = () => {
        // Capas de nieve del portal principal
        buildLayer(CFG.back);
        buildLayer(CFG.front);

        // Decoración del splash screen
        initSplashXmas();
    };

    // Funciona tanto si el script se carga en <head> (diferido)
    // como si va al final del <body>.
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})(); // IIFE — scope completamente aislado
