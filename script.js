let menu = document.querySelector('#menu-icon');
let navbar = document.querySelector('.navbar');
let navClose = document.querySelector('#nav-close');
menu.setAttribute('role', 'button');
menu.setAttribute('aria-label', 'Toggle navigation');
menu.setAttribute('aria-expanded', 'false');

menu.onclick = (e) => {
    e.stopPropagation(); // prevent click from bubbling to the document
    const expanded = menu.classList.toggle('bx-x');
    navbar.classList.toggle('active');
    menu.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    // show/hide close icon for clarity
    if (navClose) navClose.style.display = expanded ? 'block' : 'none';
    // when opening, focus the first link for keyboard users
    if (expanded) {
        const firstLink = navbar.querySelector('a');
        if (firstLink) firstLink.focus();
    }
};

// close navbar on scroll
window.onscroll = () => {
    menu.classList.remove('bx-x');
    navbar.classList.remove('active');
    menu.setAttribute('aria-expanded', 'false');
    if (navClose) navClose.style.display = 'none';
};

// close navbar when clicking outside
document.addEventListener('click', (e) => {
    if (!menu.contains(e.target) && !navbar.contains(e.target)) {
        menu.classList.remove('bx-x');
        navbar.classList.remove('active');
        menu.setAttribute('aria-expanded', 'false');
        if (navClose) navClose.style.display = 'none';
    }
});

// close navbar when clicking a nav link (improves mobile UX)
document.querySelectorAll('.navbar a').forEach((link) => {
    link.addEventListener('click', () => {
        menu.classList.remove('bx-x');
        navbar.classList.remove('active');
        menu.setAttribute('aria-expanded', 'false');
        if (navClose) navClose.style.display = 'none';
    });
});

// close when clicking the visible overlay background (but not on links)
navbar.addEventListener('click', (e) => {
    if (e.target === navbar) {
        menu.classList.remove('bx-x');
        navbar.classList.remove('active');
        menu.setAttribute('aria-expanded', 'false');
        if (navClose) navClose.style.display = 'none';
    }
});

// close button
if (navClose) {
    navClose.addEventListener('click', (e) => {
        e.stopPropagation();
        menu.classList.remove('bx-x');
        navbar.classList.remove('active');
        menu.setAttribute('aria-expanded', 'false');
        navClose.style.display = 'none';
    });
}

// close on Esc key and simple focus trap when navbar is open
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        menu.classList.remove('bx-x');
        navbar.classList.remove('active');
        menu.setAttribute('aria-expanded', 'false');
        if (navClose) navClose.style.display = 'none';
    }
    if (navbar.classList.contains('active') && e.key === 'Tab') {
        const focusable = navbar.querySelectorAll('a');
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey) {
            if (document.activeElement === first) {
                e.preventDefault();
                last.focus();
            }
        } else {
            if (document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        }
    }
});

// play the hero's load-in sequence once the page is ready
window.addEventListener('load', () => {
    document.body.classList.add('loaded');
});

// reveal sections as they enter the viewport
const scrollReveals = document.querySelectorAll('.reveal--scroll');
if (scrollReveals.length && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    revealObserver.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.15 }
    );
    scrollReveals.forEach((el) => revealObserver.observe(el));
} else {
    scrollReveals.forEach((el) => el.classList.add('is-visible'));
}

// highlight the nav link for the section currently in view
const trackedSections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.navbar a');
if (trackedSections.length && 'IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const id = entry.target.getAttribute('id');
                    navLinks.forEach((link) => {
                        link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
                    });
                }
            });
        },
        { rootMargin: '-45% 0px -45% 0px' }
    );
    trackedSections.forEach((section) => navObserver.observe(section));
}

// contact card: copy the email address for visitors without a configured mail client
const copyBtn = document.querySelector('#copy-email');
const copyStatus = document.querySelector('#copy-status');
if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
        const email = 'saksham.koh@gmail.com';
        try {
            await navigator.clipboard.writeText(email);
            if (copyStatus) copyStatus.textContent = 'Copied to your clipboard.';
        } catch (err) {
            if (copyStatus) copyStatus.textContent = `Copy failed. The address is ${email}.`;
        }
        copyBtn.textContent = 'Copied';
        setTimeout(() => {
            copyBtn.textContent = 'Copy';
        }, 2000);
    });
}
