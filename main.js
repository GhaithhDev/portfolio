const LINK_META = {
    game:      { label: 'Play Game',   icon: '🎮' },
    video:     { label: 'Watch Demo',  icon: '▶' },
    live:      { label: 'Live Demo',   icon: '🌐' },
    repo:      { label: 'View Code',   icon: '⌨' },
    article:   { label: 'Read More',   icon: '📄' },
    schematic: { label: 'Schematic',   icon: '📐' },
    download:  { label: 'Download',    icon: '⬇' },
};

const SECTION_ICONS = {
    roblox:      '🎮',
    mobile:      '📱',
    electronics: '⚡',
};

function escapeHtml(str) {
    const d = document.createElement('div');
    d.textContent = String(str);
    return d.innerHTML;
}

function buildLinks(links) {
    if (!links) return '';
    return Object.entries(links)
        .filter(([, url]) => url)
        .map(([key, url]) => {
            const { label, icon } = LINK_META[key] || { label: key, icon: '🔗' };
            return `<a href="${url}" target="_blank" rel="noopener noreferrer" class="card-link">${icon} ${label}</a>`;
        })
        .join('');
}

function createCard(project, section, index) {
    const img = project.image
        ? `<img src="${escapeHtml(project.image)}" alt="${escapeHtml(project.title)}" loading="lazy">`
        : `<div class="card-placeholder">${SECTION_ICONS[section] || '🖼'}</div>`;

    const tags = (project.tags || [])
        .map(t => `<span class="tag">${escapeHtml(t)}</span>`)
        .join('');

    const url = `project.html?s=${encodeURIComponent(section)}&i=${index}`;

    return `
        <a href="${url}" class="card fade-in">
            <div class="card-image">${img}</div>
            <div class="card-body">
                <h3>${escapeHtml(project.title)}</h3>
                <p>${escapeHtml(project.description)}</p>
                ${tags ? `<div class="tags">${tags}</div>` : ''}
                <span class="card-view-more">View details →</span>
            </div>
        </a>`;
}

function renderSection(projects, gridId, section) {
    const grid = document.getElementById(gridId);
    if (!projects || projects.length === 0) {
        grid.innerHTML = '<p class="no-projects">No projects added yet.</p>';
        return;
    }
    grid.innerHTML = projects.map((p, i) => createCard(p, section, i)).join('');
}

function setupScrollObserver() {
    const observer = new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); } });
    }, { threshold: 0.12 });
    document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));
}

function setupNavbar() {
    const nav = document.getElementById('navbar');
    const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
}

function setupMobileNav() {
    const toggle = document.getElementById('navToggle');
    const links  = document.getElementById('navLinks');
    toggle.addEventListener('click', () => links.classList.toggle('open'));
    links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => links.classList.remove('open')));
}

async function init() {
    try {
        const res  = await fetch('content.json');
        const data = await res.json();
        renderSection(data.roblox,      'roblox-grid',      'roblox');
        renderSection(data.mobile,      'mobile-grid',      'mobile');
        renderSection(data.electronics, 'electronics-grid', 'electronics');
    } catch (err) {
        console.error('Could not load content.json:', err);
    }
    setupScrollObserver();
    setupNavbar();
    setupMobileNav();
}

document.addEventListener('DOMContentLoaded', init);
