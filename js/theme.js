{
    const root = document.documentElement;

    const setTheme = (theme) => {
        root.dataset.theme = theme;
        root.style.colorScheme = theme;
    };

    const currentTheme = () => root.dataset.theme ||
        (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

    const updateLabel = (button) => {
        const isDark = currentTheme() === 'dark';
        button.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    };

    // Toggle sound: played through Web Audio so the iPhone silent switch mutes it.
    let audioContext;
    let toggleSound;
    const soundBytes = fetch('/assets/sounds/theme-toggle.mp3')
        .then((response) => response.arrayBuffer())
        .catch(() => null);

    const playToggleSound = async () => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        try {
            audioContext ??= new (window.AudioContext || window.webkitAudioContext)();
            if (audioContext.state === 'suspended') await audioContext.resume();
            if (!toggleSound) {
                const bytes = await soundBytes;
                if (!bytes) return;
                toggleSound = await audioContext.decodeAudioData(bytes);
            }
            const source = audioContext.createBufferSource();
            const volume = audioContext.createGain();
            volume.gain.value = 0.3;
            source.buffer = toggleSound;
            source.connect(volume).connect(audioContext.destination);
            source.start();
        } catch (e) {}
    };

    try {
        const saved = localStorage.getItem('theme');
        if (saved === 'light' || saved === 'dark') setTheme(saved);
    } catch (e) {}

    document.addEventListener('DOMContentLoaded', () => {
        document.querySelectorAll('.theme-toggle').forEach((button) => {
            updateLabel(button);
            button.addEventListener('click', () => {
                const next = currentTheme() === 'dark' ? 'light' : 'dark';
                playToggleSound();
                window.umami?.track('Theme toggle', { to: next });
                try { localStorage.setItem('theme', next); } catch (e) {}

                const apply = () => {
                    setTheme(next);
                    updateLabel(button);
                };
                const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                if (document.startViewTransition && !reduceMotion) {
                    document.startViewTransition(apply);
                } else {
                    apply();
                }
            });
        });
    });
}
