// ==UserScript==
// @name MangaPark - UI Tweaks
// @icon https://mangapark.net/static-assets/img/favicon.ico
// @namespace http://tampermonkey.net/
// @version 1.3
// @description Makes MangaPark look cleaner and more modern with improved UI and some customization
// @author WhoCares4400
// @match https://mangapark.com/*
// @match https://mangapark.org/*
// @match https://mangapark.net/*
// @match https://mangapark.to/*
// @match https://mangapark.io/*
// @match https://mangapark.me/*
// @match https://comicpark.org/*
// @match https://comicpark.to/*
// @match https://readpark.org/*
// @match https://readpark.net/*
// @match https://parkmanga.com/*
// @match https://parkmanga.net/*
// @match https://parkmanga.org/*
// @match https://mpark.to/*
// @grant none
// @run-at document-start
// ==/UserScript==

(function() {
    'use strict';

    // ===== CONFIG =====
    const STORAGE_KEY = 'mp-modern-settings';

    const DEFAULT_SETTINGS = {
        clampTags: true,        // limit number of tags shown per item
        hideStats: false,       // hide follower/review/comment counts
        hideOptionsDots: true,  // hide the "..." menu buttons on cards
        hideAvatarsTime: true,  // hide uploader avatars and timestamps
        compact: true,          // tighter spacing (always enabled)
        softenThumbnails: true  // subtle hover effects on covers (always enabled)
    };

    // ===== GLOBALS =====
    let userSettings = loadUserSettings();

    // ===== INITIALIZATION =====
    // Add our root class early to prevent flash of unstyled content
    document.documentElement.classList.add('mp-modern');

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initialize);
    } else {
        initialize();
    }

    function initialize() {
        injectStyles();
        createSettingsPanel();
        applyUserSettings();
        watchForNewContent();
        enhanceExistingContent();
        addAnimationStyles();
    }

    // ===== STYLE INJECTION =====
    function injectStyles() {
        const styleElement = document.createElement('style');
        styleElement.id = 'mp-modern-style';
        styleElement.textContent = getMainStyles();
        document.head.appendChild(styleElement);
    }

    function getMainStyles() {
        return `
/* MangaPark Modern UI - Root Variables & Base Styles */
.mp-modern {
    /* Color scheme */
    --modern-bg: #0a0a0b;
    --modern-surface: #151519;
    --modern-surface-2: #1a1a1f;
    --modern-surface-hover: #222229;
    --modern-surface-active: #2a2a33;
    --modern-border: #2a2a30;
    --modern-border-light: #3a3a44;
    --modern-text: #e5e7eb;
    --modern-text-muted: #a1a1aa;
    --modern-text-dim: #8a8a92;
    --modern-accent: #7c7cff;
    --modern-accent-2: #4f46e5;
    --modern-success: #10b981;
    --modern-warning: #f59e0b;
    --modern-error: #ef4444;

    /* Border radius */
    --modern-radius: 14px;
    --modern-radius-sm: 10px;

    /* Shadows */
    --modern-shadow: 0 6px 18px rgba(0,0,0,.28);
    --modern-shadow-soft: 0 4px 10px rgba(0,0,0,.25);
    --modern-shadow-lg: 0 16px 28px rgba(0,0,0,.35);

    /* DaisyUI compatibility - bridge to make existing components work */
    --b1: var(--modern-bg);
    --b2: #0f0f14;
    --b3: var(--modern-surface);
    --bc: var(--modern-text);
    --p: 125 125 255;
    --pc: 255 255 255;
    --s: 79 70 229;
    --sc: 255 255 255;
    --n: 26 26 32;
    --nc: 229 231 235;
    --rounded-box: 16px;
    --rounded-btn: 12px;
    --rounded-badge: 9999px;
    --tab-border: 0;
    --btn-text-case: none;
}

/* Base layout */
.mp-modern, .mp-modern body, .mp-modern html {
    background: var(--modern-bg) !important;
    color: var(--modern-text) !important;
    font-family: Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji" !important;
    letter-spacing: .1px;
}

/* Header styling */
.mp-modern header, .mp-modern nav, .mp-modern .navbar {
    border-bottom: 1px solid var(--modern-border) !important;
    box-shadow: var(--modern-shadow-soft) !important;
}

/* Button styling */
.mp-modern .btn {
    border-radius: var(--modern-radius-sm) !important;
    border: 1px solid var(--modern-border) !important;
    background: var(--modern-surface-2) !important;
    color: var(--modern-text) !important;
    font-weight: 600 !important;
    transition: transform .15s ease, box-shadow .15s ease !important;
}

.mp-modern .btn:hover {
    transform: translateY(-1px);
    box-shadow: var(--modern-shadow);
}

.mp-modern .btn-primary {
    background: var(--modern-accent) !important;
    border-color: var(--modern-accent) !important;
    color: #fff !important;
}

.mp-modern .btn-primary:hover {
    background: var(--modern-accent-2) !important;
    border-color: var(--modern-accent-2) !important;
}

.mp-modern .btn-ghost {
    background: transparent !important;
    border-color: transparent !important;
    color: var(--modern-text-muted) !important;
}

.mp-modern .btn-ghost:hover {
    background: var(--modern-surface-hover) !important;
    color: var(--modern-text) !important;
}

/* Links */
.mp-modern a {
    color: var(--modern-text) !important;
    text-decoration: none;
}

.mp-modern a:hover {
    color: #c4c4ff !important;
}

/* Cards and surfaces */
.mp-modern .card,
.mp-modern .bg-base-200,
.mp-modern .bg-base-300,
.mp-modern .modal-box,
.mp-modern .dropdown-content {
    background: var(--modern-surface) !important;
    border: 1px solid var(--modern-border) !important;
    border-radius: var(--modern-radius) !important;
    box-shadow: var(--modern-shadow-soft) !important;
}

/* Convert boring list rows into nice cards */
.mp-modern .grid.gap-5 > .flex.border-b,
.mp-modern .grid [class*="border-b"][class*="pb-3"].flex {
    background: var(--modern-surface) !important;
    border: 1px solid var(--modern-border) !important;
    border-radius: var(--modern-radius) !important;
    padding: 12px !important;
    box-shadow: var(--modern-shadow-soft) !important;
    transition: transform .2s ease, box-shadow .2s ease, border-color .2s ease !important;
    margin: 2px 0 !important;
}

.mp-modern .grid.gap-5 > .flex.border-b:hover {
    transform: translateY(-2px);
    box-shadow: var(--modern-shadow-lg) !important;
    border-color: var(--modern-border-light) !important;
}

.mp-modern .grid.gap-5 > .flex.border-b.pb-3 {
    border-bottom: none !important;
}

/* Thumbnail sizing and styling */
.mp-modern .grid .shrink-0.basis-20,
.mp-modern .grid .shrink-0.basis-24 {
    width: 112px !important;
    min-width: 112px !important;
}

.mp-modern img[src*="/thumb/"],
.mp-modern img[src*="cover"],
.mp-modern .group img {
    border-radius: 12px !important;
}

/* Subtle image enhancement on hover */
.mp-modern.mp-soften .group img {
    transition: transform .25s ease, filter .25s ease !important;
    filter: saturate(.95) contrast(1.02);
}

.mp-modern.mp-soften .group:hover img {
    transform: scale(1.02);
    filter: saturate(1.08) contrast(1.05);
}

/* Title styling */
.mp-modern h3.font-bold {
    font-weight: 700 !important;
    letter-spacing: .1px;
    line-height: 1.2rem;
}

.mp-modern h3.font-bold a {
    color: #fff !important;
}

.mp-modern h3.font-bold a:hover {
    color: var(--modern-accent) !important;
}

/* Hide stats when requested (keeps rating visible) */
.mp-modern.mp-hide-stats [id^="comic-follow-swap"],
.mp-modern.mp-hide-stats span i[name="rate-review"],
.mp-modern.mp-hide-stats span i[name="comments"] {
    display: none !important;
}

.mp-modern .text-yellow-500 {
    color: #fbbf24 !important;
}

/* Hide three-dot menus when requested */
.mp-modern.mp-hide-dots button i[name="dots-two-horizontal"],
.mp-modern.mp-hide-dots button.btn-square {
    display: none !important;
}

/* Tag management */
.mp-modern .flex.flex-wrap.text-xs.opacity-70 {
    color: var(--modern-text-dim) !important;
}

/* Limit tags to first 4 when clamping is enabled */
.mp-modern.mp-clamp-tags .flex.flex-wrap.text-xs.opacity-70 span:nth-child(n+5) {
    display: none !important;
}

.mp-modern.mp-clamp-tags .flex.flex-wrap.text-xs.opacity-70 {
    display: -webkit-box !important;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    gap: .25rem !important;
}

/* Hide uploader info when requested */
.mp-modern.mp-hide-avatars-time .flex.flex-nowrap.justify-between .avatar,
.mp-modern.mp-hide-avatars-time .flex.flex-nowrap.justify-between time {
    display: none !important;
}

/* Section headers */
.mp-modern .space-y-5 > .text-xl,
.mp-modern b.text-xl {
    color: var(--modern-text) !important;
}

/* Form inputs */
.mp-modern input,
.mp-modern select,
.mp-modern textarea {
    color: var(--modern-text) !important;
    border: 1px solid var(--modern-border) !important;
    border-radius: var(--modern-radius-sm) !important;
}

.mp-modern input:focus,
.mp-modern select:focus,
.mp-modern textarea:focus {
    outline: none !important;
    border-color: var(--modern-accent) !important;
    box-shadow: 0 0 0 3px rgba(124,124,255,.18) !important;
}

/* Modals and dropdowns */
.mp-modern .dropdown-content,
.mp-modern .modal-box {
    background: var(--modern-surface) !important;
    border: 1px solid var(--modern-border) !important;
    border-radius: var(--modern-radius) !important;
    box-shadow: var(--modern-shadow-lg) !important;
}

.mp-modern .modal {
    background: rgba(0,0,0,.55) !important;
    backdrop-filter: blur(6px);
}

/* Custom scrollbars */
.mp-modern ::-webkit-scrollbar {
    width: 10px;
    height: 10px;
}

.mp-modern ::-webkit-scrollbar-track {
    background: var(--modern-bg);
}

.mp-modern ::-webkit-scrollbar-thumb {
    background: var(--modern-border);
    border-radius: 6px;
}

.mp-modern ::-webkit-scrollbar-thumb:hover {
    background: var(--modern-border-light);
}

/* Typography */
.mp-modern h1, .mp-modern h2, .mp-modern h3, .mp-modern h4 {
    color: var(--modern-text);
}

.mp-modern .text-base-content {
    color: var(--modern-text-muted) !important;
}

/* Compact mode - tighter spacing */
.mp-modern.mp-compact .grid.gap-5 {
    gap: 12px !important;
}

.mp-modern.mp-compact .grid .flex.border-b.pb-3 {
    padding: 10px 12px !important;
}

.mp-modern.mp-compact h3.font-bold {
    font-size: 1rem !important;
}

/* Smooth transitions for everything */
.mp-modern * {
    transition: background-color .15s ease, color .15s ease, border-color .15s ease;
}

/* Better focus indicators */
.mp-modern *:focus-visible {
    outline: 2px solid var(--modern-accent-2) !important;
    outline-offset: 2px;
}

/* Settings panel positioning */
.mp-modern #mp-modern-panel {
    position: fixed;
    right: 3.25rem;
    bottom: 3rem;
    background: var(--modern-surface);
    color: var(--modern-text);
    border: 1px solid var(--modern-border);
    border-radius: 14px;
    box-shadow: var(--modern-shadow-lg);
    padding: 10px 12px;
    width: 260px;
    transform: translateY(0);
    opacity: .96;
    backdrop-filter: blur(6px);
    z-index: 9999;
}

.mp-modern #mp-modern-handle {
    position: fixed;
    right: 3.25rem;
    bottom: 1rem;
    height: 2rem;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 0rem 0.5rem;
    border-radius: 8px;
    border: 1px solid var(--modern-border);
    background: var(--modern-surface-2);
    box-shadow: var(--modern-shadow);
    color: var(--modern-text);
    cursor: pointer;
    user-select: none;
    font-weight: 600;
    font-size: 14px;
    z-index: 10000;
    transition: transform .15s ease, box-shadow .15s ease;
    opacity: 0.3;
}

.mp-modern #mp-modern-handle:hover {
    opacity: 1;
    transform: translateY(-1px);
    box-shadow: var(--modern-shadow-lg);
}

.mp-modern #mp-modern-panel h4 {
    font-size: .95rem;
    margin: 0 0 6px;
    color: #fff;
}

.mp-modern #mp-modern-panel label {
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
}

.mp-modern #mp-modern-panel input[type="checkbox"] {
    accent-color: #7c7cff;
    width: 16px;
    height: 16px;
}

.mp-modern #mp-modern-panel .row {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.mp-modern #mp-modern-panel .desc {
    color: var(--modern-text-dim);
    font-size: .84rem;
    line-height: 1;
    margin-bottom: 0.5rem;
}

/* Specific layout fixes */
img.w-full.h-36.group-hover {
    height: auto !important;
}

.grid.select-none {
    gap: .5rem !important;
}

.grid .relative.w-full.group {
    display: flex;
    align-items: center;
    width: 7rem !important;
    border-radius: 12px !important;
}

.grid .shrink-0.w-20 {
    width: auto;
}

.grid .relative.w-full.group .swap.swap-flip.opacity-80 {
    font-size: 0.8rem;
    background: #1a1a1aab;
    color: #bdbdbd;
    font-weight: 600;
    text-shadow: 0 0 BLACK;
    border-radius: 0.25rem;
    padding: 0 0.25rem;
}

.grid .relative.w-full.group:hover .swap.swap-flip.opacity-80 {
    opacity: 1;
}

.grid .relative.w-full.group .absolute.right-0.bottom-0.left-0 {
    line-height: 0;
    padding: 0 0.25rem;
}

a.link.link-hover.text-sm.text-white.line-clamp-1.font-bold {
    line-height: 1;
    padding-top: 0.25rem;
    font-size: 0.8rem;
}

div[id^="review-"] .limit-html,
div[id^="comment-"] .limit-html {
    font-size: 0.95rem;
}

header fieldset input[placeholder="search"] {
    height: 2.5rem;
}

header fieldset .absolute.top-0.right-0.bottom-0.flex.rounded-btn.overflow-hidden {
    border-radius: var(--modern-radius-sm) !important;
}
`;
    }

    // ===== SETTINGS PANEL =====
    function createSettingsPanel() {
        createToggleButton();
        createSettingsUI();
        setupEventListeners();
        initializeCheckboxStates();
    }

    function createToggleButton() {
        const toggleButton = document.createElement('div');
        toggleButton.id = 'mp-modern-handle';
        toggleButton.title = 'Modern UI settings';
        toggleButton.innerHTML = 'UI ⚙️';
        document.documentElement.appendChild(toggleButton);
    }

    function createSettingsUI() {
        const settingsPanel = document.createElement('div');
        settingsPanel.id = 'mp-modern-panel';
        settingsPanel.style.display = 'none';
        settingsPanel.innerHTML = `
            <h4>WhoCares4400's UI Tweaks</h4>
            <div class="desc">Customization settings</div>
            <label><input id="mp-set-clamp" type="checkbox"> Clamp tags</label>
            <label><input id="mp-set-stats" type="checkbox"> Hide extra stats</label>
            <label><input id="mp-set-dots" type="checkbox"> Hide "..." options</label>
            <label><input id="mp-set-avatars" type="checkbox"> Hide avatars/time</label>
        `;
        document.documentElement.appendChild(settingsPanel);
    }

    function setupEventListeners() {
        const toggleButton = document.getElementById('mp-modern-handle');
        const settingsPanel = document.getElementById('mp-modern-panel');
        let isPanelOpen = false;

        // Toggle panel on button click
        toggleButton.addEventListener('click', () => {
            isPanelOpen = !isPanelOpen;
            settingsPanel.style.display = isPanelOpen ? 'block' : 'none';
            saveUserSettings();
        });

        // Close panel when clicking outside
        document.addEventListener('click', (event) => {
            if (isPanelOpen &&
                !settingsPanel.contains(event.target) &&
                !toggleButton.contains(event.target)) {
                isPanelOpen = false;
                settingsPanel.style.display = 'none';
            }
        });

        // Setting change handlers
        setupSettingToggle('mp-set-clamp', 'clampTags');
        setupSettingToggle('mp-set-stats', 'hideStats');
        setupSettingToggle('mp-set-dots', 'hideOptionsDots');
        setupSettingToggle('mp-set-avatars', 'hideAvatarsTime');
    }

    function setupSettingToggle(checkboxId, settingKey) {
        const checkbox = document.getElementById(checkboxId);
        checkbox.addEventListener('change', (event) => {
            userSettings[settingKey] = event.target.checked;
            applyUserSettings();
            saveUserSettings();
        });
    }

    function initializeCheckboxStates() {
        document.getElementById('mp-set-clamp').checked = userSettings.clampTags;
        document.getElementById('mp-set-stats').checked = userSettings.hideStats;
        document.getElementById('mp-set-dots').checked = userSettings.hideOptionsDots;
        document.getElementById('mp-set-avatars').checked = userSettings.hideAvatarsTime;
    }

    // ===== SETTINGS MANAGEMENT =====
    function applyUserSettings() {
        const root = document.documentElement;

        // Always enable these features
        root.classList.add('mp-compact');
        root.classList.add('mp-soften');

        // Apply user-controllable settings
        toggleCSSClass(root, 'mp-clamp-tags', userSettings.clampTags);
        toggleCSSClass(root, 'mp-hide-stats', userSettings.hideStats);
        toggleCSSClass(root, 'mp-hide-dots', userSettings.hideOptionsDots);
        toggleCSSClass(root, 'mp-hide-avatars-time', userSettings.hideAvatarsTime);
    }

    function toggleCSSClass(element, className, shouldAdd) {
        if (shouldAdd) {
            element.classList.add(className);
        } else {
            element.classList.remove(className);
        }
    }

    function loadUserSettings() {
        try {
            const savedSettings = localStorage.getItem(STORAGE_KEY);
            if (savedSettings) {
                return { ...DEFAULT_SETTINGS, ...JSON.parse(savedSettings) };
            }
        } catch (error) {
            console.warn('Failed to load settings:', error);
        }
        return { ...DEFAULT_SETTINGS };
    }

    function saveUserSettings() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(userSettings));
        } catch (error) {
            console.warn('Failed to save settings:', error);
        }
    }

    // ===== CONTENT ENHANCEMENT =====
    function watchForNewContent() {
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === 'childList') {
                    mutation.addedNodes.forEach((node) => {
                        if (node.nodeType === Node.ELEMENT_NODE) {
                            enhanceContent(node);
                        }
                    });
                }
            });
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    function enhanceExistingContent() {
        enhanceContent(document);
    }

    function enhanceContent(container) {
        addImageLoadingEffects(container);
        addButtonRippleEffects(container);
    }

    function addImageLoadingEffects(container) {
        container.querySelectorAll('img').forEach((img) => {
            if (!img.dataset.mpEnhanced) {
                img.dataset.mpEnhanced = '1';

                if (!img.complete) {
                    img.style.opacity = '0.6';
                    img.style.transition = 'opacity .25s ease';

                    img.addEventListener('load', () => {
                        img.style.opacity = '1';
                    }, { once: true });
                }
            }
        });
    }

    function addButtonRippleEffects(container) {
        container.querySelectorAll('.btn').forEach((button) => {
            if (!button.dataset.mpRipple) {
                button.dataset.mpRipple = '1';

                button.addEventListener('click', (event) => {
                    createRippleEffect(button, event);
                });
            }
        });
    }

    function createRippleEffect(button, clickEvent) {
        const ripple = document.createElement('span');
        const buttonRect = button.getBoundingClientRect();
        const rippleSize = Math.max(buttonRect.width, buttonRect.height);

        const rippleX = clickEvent.clientX - buttonRect.left - rippleSize / 2;
        const rippleY = clickEvent.clientY - buttonRect.top - rippleSize / 2;

        ripple.style.cssText = `
            position: absolute;
            border-radius: 50%;
            pointer-events: none;
            background: rgba(255,255,255,.25);
            width: ${rippleSize}px;
            height: ${rippleSize}px;
            left: ${rippleX}px;
            top: ${rippleY}px;
            transform: scale(0);
            animation: mp-ripple .6s linear;
        `;

        button.style.position = 'relative';
        button.style.overflow = 'hidden';
        button.appendChild(ripple);

        setTimeout(() => ripple.remove(), 620);
    }

    // ===== ANIMATIONS =====
    function addAnimationStyles() {
        const animationStyle = document.createElement('style');
        animationStyle.textContent = `
            @keyframes mp-ripple {
                to {
                    transform: scale(3.4);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(animationStyle);
    }

})();