
/*
    StudyGraph - public landing page.

    This file only manages the mobile menu and feature display.
    Login and registration are always handled by the existing auth.js.
*/

document.addEventListener('DOMContentLoaded', function () {
    setupMobileMenu();
    setupFeatureShowcase();
});


// Opening and closing the mobile navigation menu.
function setupMobileMenu() {
    const button = document.getElementById('mobileMenuButton');
    const menu = document.getElementById('mobileMenu');

    if (!button || !menu) {
        return;
    }

    function setMenuState(isOpen) {
        menu.hidden = !isOpen;
        button.setAttribute('aria-expanded', String(isOpen));
        button.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
        button.querySelector('i').className = isOpen ? 'bi bi-x-lg' : 'bi bi-list';
    }

    button.addEventListener('click', function () {
        setMenuState(menu.hidden);
    });

    menu.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () {
            setMenuState(false);
        });
    });

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && !menu.hidden) {
            setMenuState(false);
            button.focus();
        }
    });

    document.addEventListener('click', function (event) {
        if (!menu.hidden && !menu.contains(event.target) && !button.contains(event.target)) {
            setMenuState(false);
        }
    });

    window.addEventListener('resize', function () {
        if (window.innerWidth > 600) {
            setMenuState(false);
        }
    });
}


// Example content for the three existing modules.
function getFeatureExample(featureName) {
    if (featureName === 'knowledge') {
        return {
            title: 'Knowledge Graph',
            content: `
                <div class="demo-knowledge">
                    <svg viewBox="0 0 520 290" role="img" aria-label="Example of connected notes about physics">
                        <line class="graph-line" x1="260" y1="139" x2="133" y2="66" />
                        <line class="graph-line" x1="260" y1="139" x2="390" y2="74" />
                        <line class="graph-line" x1="260" y1="139" x2="162" y2="218" />
                        <line class="graph-line" x1="260" y1="139" x2="371" y2="215" />
                        <circle class="graph-node primary" cx="260" cy="139" r="58" />
                        <circle class="graph-node" cx="133" cy="66" r="46" />
                        <circle class="graph-node" cx="390" cy="74" r="46" />
                        <circle class="graph-node" cx="162" cy="218" r="46" />
                        <circle class="graph-node" cx="371" cy="215" r="46" />
                        <text x="260" y="136"><tspan x="260">Newton's</tspan><tspan x="260" dy="17">Laws</tspan></text>
                        <text x="133" y="70">Motion</text>
                        <text x="390" y="78">Forces</text>
                        <text x="162" y="223">Mass</text>
                        <text x="371" y="220">Energy</text>
                    </svg>
                    <span class="graph-caption"><i class="bi bi-diagram-3" aria-hidden="true"></i> Ideas that connect</span>
                </div>
            `
        };
    }

    if (featureName === 'exams') {
        return {
            title: 'Exam planning',
            content: `
                <div class="demo-exams">
                    <div class="exam-highlight">
                        <div class="exam-day"><strong>24</strong><small>NOV</small></div>
                        <div class="exam-info"><strong>Physics test</strong><small>Stay ready for what's next</small></div>
                    </div>
                    <div class="exam-row"><span><i class="bi bi-book" aria-hidden="true"></i> Mathematics</span><small>Coming up</small></div>
                    <div class="exam-row"><span><i class="bi bi-journal-text" aria-hidden="true"></i> English</span><span class="exam-tag">Scheduled</span></div>
                </div>
            `
        };
    }

    return {
        title: 'Notebook',
        content: `
            <div class="demo-notebook">
                <div class="demo-document-label"><i class="bi bi-file-earmark-text" aria-hidden="true"></i> Physics / My notes</div>
                <h3>Newton's Laws</h3>
                <p>An object stays in motion unless a force acts on it.</p>
                <div class="demo-writing-lines" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
                <div class="demo-note-tag"><i class="bi bi-check2-circle" aria-hidden="true"></i> Notes in one place</div>
            </div>
        `
    };
}


// Display the sample screen of the selected module when a tab is clicked.
function setupFeatureShowcase() {
    const tabs = Array.from(document.querySelectorAll('.showcase-tab'));
    const featurePanel = document.getElementById('feature-panel');
    const title = document.getElementById('featureWindowTitle');
    const content = document.getElementById('featureWindowContent');

    if (!tabs.length || !featurePanel || !title || !content) {
        return;
    }

    function showFeature(button) {
        const example = getFeatureExample(button.dataset.feature);

        tabs.forEach(function (tab) {
            const isSelected = tab === button;
            tab.classList.toggle('is-selected', isSelected);
            tab.setAttribute('aria-selected', String(isSelected));
            tab.tabIndex = isSelected ? 0 : -1;
        });

        title.textContent = example.title;
        content.innerHTML = example.content;
        featurePanel.setAttribute('aria-labelledby', button.id);
    }

    tabs.forEach(function (button, currentIndex) {
        button.addEventListener('click', function () {
            showFeature(button);
        });

        // The selected tabs can also be navigated using the keyboard.
        button.addEventListener('keydown', function (event) {
            let nextIndex = currentIndex;

            if (event.key === 'ArrowRight') {
                nextIndex = (currentIndex + 1) % tabs.length;
            } else if (event.key === 'ArrowLeft') {
                nextIndex = (currentIndex + tabs.length - 1) % tabs.length;
            } else if (event.key === 'Home') {
                nextIndex = 0;
            } else if (event.key === 'End') {
                nextIndex = tabs.length - 1;
            } else {
                return;
            }

            event.preventDefault();
            showFeature(tabs[nextIndex]);
            tabs[nextIndex].focus();
        });
    });
}
