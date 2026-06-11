const SECTION_ANCHORS = {
    roblox:      'roblox',
    mobile:      'mobile-web',
    electronics: 'electronics',
};

const SECTION_ICONS = {
    roblox:      '🎮',
    mobile:      '📱',
    electronics: '⚡',
};

const LINK_META = {
    game:      { label: 'Play Now',          icon: '🎮', primary: true  },
    live:      { label: 'Live Demo',         icon: '🌐', primary: true  },
    video:     { label: 'Watch on YouTube',  icon: '▶',  primary: false },
    repo:      { label: 'View Code',         icon: '⌨',  primary: false },
    article:   { label: 'Read Article',      icon: '📄', primary: false },
    schematic: { label: 'View Schematic',    icon: '📐', primary: false },
    download:  { label: 'Download',          icon: '⬇',  primary: false },
};

function escapeHtml(str) {
    const d = document.createElement('div');
    d.textContent = String(str || '');
    return d.innerHTML;
}

function getYouTubeId(url) {
    if (!url) return null;
    const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|v\/))([^&?/\s]+)/);
    return m ? m[1] : null;
}

function render(project, section) {
    document.title = `${project.title} | Ghaith Dev`;

    const ytId    = getYouTubeId(project.links?.video);
    const links   = project.links || {};

    const mediaHtml = ytId
        ? `<div class="project-video">
               <iframe src="https://www.youtube.com/embed/${ytId}"
                   title="${escapeHtml(project.title)}"
                   frameborder="0" allowfullscreen
                   allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture">
               </iframe>
           </div>`
        : project.image
            ? `<div class="project-banner"><img src="${escapeHtml(project.image)}" alt="${escapeHtml(project.title)}"></div>`
            : `<div class="project-banner project-banner-placeholder">${SECTION_ICONS[section] || '🖼'}</div>`;

    const primaryBtns = Object.entries(links)
        .filter(([k, u]) => u && LINK_META[k]?.primary)
        .map(([k, u]) => {
            const { label, icon } = LINK_META[k];
            return `<a href="${u}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">${icon} ${label}</a>`;
        }).join('');

    const secondaryBtns = Object.entries(links)
        .filter(([k, u]) => u && !LINK_META[k]?.primary && !(k === 'video' && ytId))
        .map(([k, u]) => {
            const { label, icon } = LINK_META[k] || { label: k, icon: '🔗' };
            return `<a href="${u}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">${icon} ${label}</a>`;
        }).join('');

    const tags = (project.tags || [])
        .map(t => `<span class="tag">${escapeHtml(t)}</span>`)
        .join('');

    const description = project.fullDescription || project.description || '';

    document.getElementById('project-content').innerHTML = `
        ${mediaHtml}
        <div class="project-info">
            <div class="project-header">
                <h1>${escapeHtml(project.title)}</h1>
                ${tags ? `<div class="tags">${tags}</div>` : ''}
            </div>
            ${primaryBtns || secondaryBtns ? `
            <div class="project-actions">
                ${primaryBtns}
                ${secondaryBtns}
            </div>` : ''}
            <div class="project-description">
                ${description.split('\n').filter(l => l.trim()).map(l => `<p>${escapeHtml(l)}</p>`).join('')}
            </div>
        </div>
    `;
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
    const params  = new URLSearchParams(window.location.search);
    const section = params.get('s') || '';
    const index   = parseInt(params.get('i') || '0', 10);

    const anchor = SECTION_ANCHORS[section] || '';
    document.getElementById('back-btn').href = `index.html#${anchor}`;

    try {
        const res      = await fetch('content.json');
        const data     = await res.json();
        const projects = data[section];

        if (!projects || !projects[index]) {
            document.getElementById('project-content').innerHTML =
                '<p style="color:var(--text-muted);text-align:center;padding:80px 0">Project not found.</p>';
        } else {
            render(projects[index], section);
        }
    } catch (err) {
        console.error('Failed to load project:', err);
    }

    setupNavbar();
    setupMobileNav();
}

document.addEventListener('DOMContentLoaded', init);
