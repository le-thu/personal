{
    document.addEventListener('click', (e) => {
        const link = e.target.closest('a[href]');
        if (!link) return;
        if (link.protocol === 'mailto:') {
            window.umami?.track('Email click');
        } else if (link.hostname !== location.hostname) {
            window.umami?.track('Outbound link', { url: link.href });
        } else if (link.pathname === '/feed.xml') {
            window.umami?.track('Feed click');
        }
    });
}
