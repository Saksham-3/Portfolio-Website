const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/* Header: solid background and small name once the page scrolls. */
const header = document.querySelector('#header');
const updateHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

/* Highlight the nav link for the section in view. */
const navLinks = document.querySelectorAll('.nav a');
const sections = document.querySelectorAll('main section[id]');
if ('IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const id = entry.target.id;
                navLinks.forEach((link) => {
                    if (link.getAttribute('href') === `#${id}`) link.setAttribute('aria-current', 'true');
                    else link.removeAttribute('aria-current');
                });
            });
        },
        { rootMargin: '-45% 0px -50% 0px' }
    );
    sections.forEach((section) => navObserver.observe(section));
}

/* Hero blocks play in on load; the rest reveal as they enter the viewport. */
requestAnimationFrame(() => {
    document.querySelectorAll('.hero .reveal').forEach((el) => el.classList.add('is-visible'));
});
const reveals = document.querySelectorAll('.reveal:not(.hero .reveal)');
if ('IntersectionObserver' in window && !reduceMotion.matches) {
    const revealObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-visible');
                revealObserver.unobserve(entry.target);
            });
        },
        { threshold: 0.12, rootMargin: '0px 0px -5% 0px' }
    );
    reveals.forEach((el) => revealObserver.observe(el));
} else {
    reveals.forEach((el) => el.classList.add('is-visible'));
}

/* Name "decrypts" once on load: each letter cycles through random glyphs, then locks. */
const title = document.querySelector('#hero-title');
const decrypt = () => {
    const text = title.textContent.trim();
    title.setAttribute('aria-label', text);
    title.textContent = '';

    const chars = [];
    text.split(' ').forEach((word, wi) => {
        if (wi > 0) title.append(' ');
        const wordEl = document.createElement('span');
        wordEl.className = 'word';
        wordEl.setAttribute('aria-hidden', 'true');
        [...word].forEach((letter) => {
            const c = document.createElement('span');
            c.className = 'char';
            c.textContent = letter;
            wordEl.append(c);
            chars.push({ el: c, final: letter });
        });
        title.append(wordEl);
    });

    if (reduceMotion.matches) return;

    // Lock each letter to its final width so scrambling never shifts the layout.
    const widths = chars.map((c) => c.el.getBoundingClientRect().width);
    chars.forEach((c, i) => {
        c.el.style.width = `${widths[i]}px`;
    });

    const glyphs = 'ABCDEFGHKMNPRSTUVXYZ0123456789#$%&*/<>';
    const start = performance.now();
    const step = 55; // ms between each letter settling
    const lead = 260; // scramble time before the first letter settles

    const tick = (now) => {
        const elapsed = now - start;
        let done = true;
        chars.forEach((c, i) => {
            if (elapsed >= lead + i * step) {
                if (c.el.textContent !== c.final) c.el.textContent = c.final;
                c.el.classList.remove('is-scrambling');
            } else {
                done = false;
                c.el.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
                c.el.classList.add('is-scrambling');
            }
        });
        if (!done) requestAnimationFrame(tick);
        else chars.forEach((c) => (c.el.style.width = ''));
    };
    requestAnimationFrame(tick);
};
if (title) {
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(decrypt);
}

/* Projects: an index of names beside one detail panel on wide screens.
   On phones every project is listed in full, so tabs are switched off. */
const tablist = document.querySelector('.work-index');
const tabs = [...document.querySelectorAll('.work-tab')];
const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));
const wide = window.matchMedia('(min-width: 761px)');
let current = 0;

const select = (index, focus = false) => {
    current = index;
    tabs.forEach((tab, i) => {
        const on = i === index;
        tab.setAttribute('aria-selected', on ? 'true' : 'false');
        tab.tabIndex = on ? 0 : -1;
        panels[i].hidden = !on;
    });
    if (focus) tabs[index].focus();
};

const applyLayout = () => {
    if (wide.matches) {
        tablist.setAttribute('role', 'tablist');
        panels.forEach((p) => p.setAttribute('role', 'tabpanel'));
        select(current);
    } else {
        tablist.removeAttribute('role');
        panels.forEach((p) => {
            p.removeAttribute('role');
            p.hidden = false;
        });
    }
};

tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(i));
    // Pointer users preview by hovering; keyboard users use arrows.
    tab.addEventListener('pointerenter', (e) => {
        if (e.pointerType === 'mouse') select(i);
    });
    tab.addEventListener('keydown', (e) => {
        const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
        if (e.key in keys) {
            e.preventDefault();
            select((i + keys[e.key] + tabs.length) % tabs.length, true);
        } else if (e.key === 'Home') {
            e.preventDefault();
            select(0, true);
        } else if (e.key === 'End') {
            e.preventDefault();
            select(tabs.length - 1, true);
        }
    });
});

applyLayout();
wide.addEventListener('change', applyLayout);
