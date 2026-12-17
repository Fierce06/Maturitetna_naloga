
/*
    StudyGraph - Mobile navigation

    On phones, we display:
    Home, Notebook, More and Profile.

    On larger screens, the existing
    navigation remains unchanged.
*/

if (document.body) {
    setupMobileNavigation();
} else {
    document.addEventListener(
        'DOMContentLoaded',
        setupMobileNavigation
    );
}


// Create the bottom navigation.
function setupMobileNavigation() {

    const path = window.location.pathname;

    const isOnHome =
        path === '/' ||
        path === '/index.html';

    const isOnNotebook =
        path === '/notebook' ||
        path === '/notebook.html';

    const isOnSettings =
        path === '/settings' ||
        path === '/settings.html';

    const isOnExtraPage =
        !isOnHome &&
        !isOnNotebook &&
        !isOnSettings;


    // Links in the expanded menu.
    const links = [
        {
            title: 'My Subjects',
            description: 'Your learning subjects',
            icon: 'bi-book',
            path: '/subjects',
            group: 'Learning'
        },
        {
            title: 'Knowledge',
            description: 'Explore connected notes',
            icon: 'bi-diagram-3',
            path: '/knowledge',
            group: 'Learning'
        },
        {
            title: 'Study',
            description: 'Your study sessions',
            icon: 'bi-mortarboard',
            path: '/study',
            group: 'Learning'
        },
        {
            title: 'Exams',
            description: 'Plan your upcoming exams',
            icon: 'bi-calendar2-check',
            path: '/exam',
            group: 'Planning'
        },
        {
            title: 'Settings',
            description: 'Manage your account',
            icon: 'bi-gear',
            path: '/settings',
            group: 'Account'
        }
    ];


    // Check whether the main layout exists.
    const mainLayout = document.body.querySelector(
        ':scope > div:first-of-type'
    );

    if (
        mainLayout &&
        mainLayout.querySelector(
            ':scope > aside:first-of-type'
        )
    ) {
        document.body.classList.add(
            'sg-mobile-layout'
        );
    }

    document.body.classList.add(
        'sg-mobile-nav-active'
    );


    // Bottom navigation.
    const bottomNav = document.createElement('nav');

    bottomNav.className = 'sg-mobile-bottom-nav';

    bottomNav.setAttribute(
        'aria-label',
        'Mobile navigation'
    );

    bottomNav.innerHTML = `
        <a href="/"
           class="sg-mobile-tab${isOnHome ? ' is-active' : ''}"
           ${isOnHome ? 'aria-current="page"' : ''}>

            <i class="bi bi-house-door${isOnHome ? '-fill' : ''}"
               aria-hidden="true"></i>

            <span>Home</span>
        </a>

        <a href="/notebook"
           class="sg-mobile-tab${isOnNotebook ? ' is-active' : ''}"
           ${isOnNotebook ? 'aria-current="page"' : ''}>

            <i class="bi bi-journal-text"
               aria-hidden="true"></i>

            <span>Notebook</span>
        </a>

        <button type="button"
                class="sg-mobile-tab sg-mobile-more-button${isOnExtraPage ? ' is-active' : ''}"
                aria-expanded="false"
                aria-controls="sg-mobile-more-menu"
                aria-haspopup="dialog">

            <i class="bi bi-grid"
               aria-hidden="true"></i>

            <span>More</span>
        </button>

        <a href="/settings#profile-photo"
           class="sg-mobile-tab sg-mobile-profile-tab${isOnSettings ? ' is-active' : ''}"
           aria-label="Open profile settings"
           ${isOnSettings ? 'aria-current="page"' : ''}>

            <img
                src="https://avatars.githubusercontent.com/u/111075940?s=400"
                alt="Your profile"
                class="sg-mobile-profile-image"
                style="transform: translateY(-9px)"
            >

            <span class="sg-mobile-profile-label"
                  aria-hidden="true">
                Profile
            </span>
        </a>
    `;


    // Dark backdrop displayed when the menu is open.
    const backdrop = document.createElement('div');

    backdrop.className = 'sg-mobile-menu-backdrop';

    backdrop.setAttribute(
        'aria-hidden',
        'true'
    );


    // Expanded menu.
    const menu = document.createElement('section');

    menu.className = 'sg-mobile-more-menu';
    menu.id = 'sg-mobile-more-menu';

    menu.setAttribute('role', 'dialog');
    menu.setAttribute('aria-modal', 'true');
    menu.setAttribute(
        'aria-label',
        'More StudyGraph pages'
    );
    menu.setAttribute('aria-hidden', 'true');
    menu.setAttribute('tabindex', '-1');

    menu.innerHTML = `
        <div class="sg-mobile-menu-grip"
             aria-hidden="true"></div>

        <header class="sg-mobile-menu-header">

            <p class="sg-mobile-menu-eyebrow">
                STUDYGRAPH
            </p>

            <button type="button"
                    class="sg-mobile-menu-close"
                    aria-label="Close menu">

                <i class="bi bi-x-lg"
                   aria-hidden="true"></i>
            </button>

        </header>

        <div class="sg-mobile-menu-content"></div>
    `;


    // Add the elements to the page.
    document.body.appendChild(backdrop);
    document.body.appendChild(menu);
    document.body.appendChild(bottomNav);


    // Add the mobile card on the Settings page.
    if (isOnSettings) {
        setupSettingsProfilePhoto();
    }


    // Synchronize the profile photo in the navigation.
    syncMobileProfilePhoto();


    // Logout button.
    const logoutButton = document.createElement('button');

    logoutButton.type = 'button';
    logoutButton.className =
        'sg-mobile-menu-item sg-mobile-logout';

    logoutButton.innerHTML = `
        <span class="sg-mobile-menu-icon">
            <i class="bi bi-box-arrow-left"
               aria-hidden="true"></i>
        </span>

        <span class="sg-mobile-menu-item-text">
            <strong>Log out</strong>
            <small>Sign out of your account</small>
        </span>

        <i class="bi bi-chevron-right sg-mobile-menu-arrow"
           aria-hidden="true"></i>
    `;


    const menuContent = menu.querySelector(
        '.sg-mobile-menu-content'
    );

    const moreButton = bottomNav.querySelector(
        '.sg-mobile-more-button'
    );

    const closeButton = menu.querySelector(
        '.sg-mobile-menu-close'
    );


    const menuNotice = document.createElement('p');

    menuNotice.className = 'sg-mobile-menu-error';
    menuNotice.hidden = true;

    menuNotice.setAttribute(
        'role',
        'alert'
    );

    menuContent.appendChild(menuNotice);

    let previousFocus = null;


    // Divide the links into groups.
    ['Learning', 'Planning', 'Account'].forEach(
        function (group) {

            const groupSection = document.createElement('div');
            groupSection.className = 'sg-mobile-menu-group';

            const title = document.createElement('h3');
            title.textContent = group;

            groupSection.appendChild(title);


            const linksGrid = document.createElement('div');
            linksGrid.className = 'sg-mobile-menu-grid';


            links.filter(function (link) {
                return link.group === group;
            }).forEach(function (link) {

                const isActive =
                    path === link.path ||
                    path === link.path + '.html';

                const element = document.createElement('a');

                element.href = link.path;

                element.className =
                    'sg-mobile-menu-item' +
                    (isActive ? ' is-current' : '');

                if (isActive) {
                    element.setAttribute(
                        'aria-current',
                        'page'
                    );
                }

                element.innerHTML = `
                    <span class="sg-mobile-menu-icon">
                        <i class="bi ${link.icon}"
                           aria-hidden="true"></i>
                    </span>

                    <span class="sg-mobile-menu-item-text">
                        <strong>${link.title}</strong>
                        <small>${link.description}</small>
                    </span>

                    <i class="bi bi-chevron-right sg-mobile-menu-arrow"
                       aria-hidden="true"></i>
                `;

                linksGrid.appendChild(element);
            });


            if (group === 'Account') {
                linksGrid.appendChild(logoutButton);
            }

            groupSection.appendChild(linksGrid);
            menuContent.appendChild(groupSection);
        }
    );


    // Open the expanded menu.
    function openMenu() {

        previousFocus = document.activeElement;

        document.body.classList.add(
            'sg-mobile-menu-open'
        );

        menu.setAttribute('aria-hidden', 'false');

        moreButton.setAttribute('aria-expanded', 'true');

        closeButton.focus();
    }


    // Close the expanded menu.
    function closeMenu() {

        if (!document.body.classList.contains(
            'sg-mobile-menu-open'
        )) {
            return;
        }

        document.body.classList.remove(
            'sg-mobile-menu-open'
        );

        menu.setAttribute('aria-hidden', 'true');

        moreButton.setAttribute('aria-expanded', 'false');


        if (
            previousFocus &&
            previousFocus.focus
        ) {
            previousFocus.focus();
        }
    }


    // Log out of the application.
    logoutButton.addEventListener('click', async function () {

        logoutButton.disabled = true;

        try {

            const response = await fetch(
                '/api/auth/logout',
                { method: 'POST' }
            );

            if (!response.ok) {
                throw new Error('Logout failed');
            }

            const data = await response.json();

            if (!data.success) {
                throw new Error('Logout failed');
            }

            window.location.assign('/login');

        } catch (error) {

            console.error(
                'Could not log out.',
                error
            );

            menuNotice.textContent =
                'Could not log out. Please try again.';

            menuNotice.hidden = false;
            logoutButton.disabled = false;
        }
    });


    // The More button opens and closes the menu.
    moreButton.addEventListener('click', function () {

        if (document.body.classList.contains(
            'sg-mobile-menu-open'
        )) {
            closeMenu();
        } else {
            openMenu();
        }
    });


    closeButton.addEventListener('click', closeMenu);
    backdrop.addEventListener('click', closeMenu);


    // The Escape key closes the menu.
    // The Tab key keeps focus within the menu.
    document.addEventListener('keydown', function (event) {

        if (!document.body.classList.contains(
            'sg-mobile-menu-open'
        )) {
            return;
        }

        if (event.key === 'Escape') {

            event.preventDefault();
            closeMenu();
            return;
        }

        if (event.key !== 'Tab') {
            return;
        }


        const focusableElements = Array.from(
            menu.querySelectorAll(
                'a[href], button:not([disabled])'
            )
        );

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];


        if (
            event.shiftKey &&
            document.activeElement === firstElement
        ) {
            event.preventDefault();
            lastElement.focus();

        } else if (
            !event.shiftKey &&
            document.activeElement === lastElement
        ) {
            event.preventDefault();
            firstElement.focus();
        }
    });


    // Close the menu when switching to a larger screen.
    const mobileScreenQuery = window.matchMedia(
        '(max-width: 767px)'
    );

    mobileScreenQuery.addEventListener(
        'change',
        function (event) {

            if (!event.matches) {
                closeMenu();
            }
        }
    );
}


// Create the mobile profile section in Settings.
function setupSettingsProfilePhoto() {

    const mainContent = document.querySelector('main');

    if (
        !mainContent ||
        document.getElementById('profile-photo')
    ) {
        return;
    }


    const settingsSection = document.createElement('section');

    settingsSection.id = 'profile-photo';

    settingsSection.className =
        'mb-6 rounded-2xl border border-slate-200 ' +
        'bg-white/90 p-5 shadow-lg shadow-slate-200/50 md:hidden';

    settingsSection.setAttribute(
        'aria-labelledby',
        'sg-settings-profile-title'
    );


    // The card is visible only on phones.
    const styleElement = document.createElement('style');

    styleElement.textContent = `
        #profile-photo {
            scroll-margin-top: 16px;
        }

        @media (min-width: 768px) {
            #profile-photo {
                display: none !important;
            }
        }
    `;

    document.head.appendChild(styleElement);


    // Appearance of the profile photo card.
    settingsSection.innerHTML = `
        <div class="mb-5 flex items-center gap-3">

            <span class="flex h-12 w-12 shrink-0 items-center
                         justify-center rounded-2xl bg-blue-100
                         text-xl text-blue-600">

                <i class="bi bi-person-heart"
                   aria-hidden="true"></i>
            </span>

            <div>
                <p class="text-[11px] font-bold tracking-widest
                          text-blue-600">
                    YOUR SPACE
                </p>

                <h2 id="sg-settings-profile-title"
                    class="text-lg font-bold text-slate-900">
                    Your profile
                </h2>

                <p class="text-sm text-slate-500">
                    Make StudyGraph yours.
                </p>
            </div>
        </div>

        <div class="flex items-center gap-4 rounded-2xl
                    border border-blue-100 bg-gradient-to-br
                    from-blue-50 to-violet-50 p-4">

            <img
                id="sg-settings-photo-preview"
                src="https://avatars.githubusercontent.com/u/111075940?s=400"
                alt="Your current profile photo"
                class="h-20 w-20 shrink-0 rounded-full
                       border-4 border-white object-cover shadow-md"
            >

            <div class="min-w-0">

                <h3 class="font-semibold text-slate-900">
                    Profile photo
                </h3>

                <p class="mt-1 text-sm leading-5 text-slate-600">
                    Choose a photo, adjust the crop or remove it.
                </p>

            </div>
        </div>

        <button
            id="sg-settings-change-photo"
            type="button"
            class="mt-4 flex w-full items-center justify-center
                   gap-2 rounded-xl bg-blue-600 px-4 py-3
                   text-sm font-semibold text-white shadow-sm
                   transition hover:bg-blue-500
                   focus-visible:outline-2
                   focus-visible:outline-offset-2
                   focus-visible:outline-blue-600">

            <i class="bi bi-camera"
               aria-hidden="true"></i>

            Change profile photo

            <i class="bi bi-arrow-right"
               aria-hidden="true"></i>
        </button>

        <p class="mt-3 text-center text-xs text-slate-500">
            JPG, PNG or WebP · Maximum 5 MB
        </p>
    `;


    // Add the new card before the other settings.
    const notice = mainContent.querySelector('#notice');

    if (notice) {
        notice.insertAdjacentElement(
            'afterend',
            settingsSection
        );
    } else {
        mainContent.prepend(settingsSection);
    }


    // Use the existing modal from user.js.
    document.addEventListener(
        'DOMContentLoaded',
        function () {

            const button = document.getElementById(
                'sg-settings-change-photo'
            );

            const desktopProfileButton = document.querySelector(
                'aside .sg-avatar-trigger'
            );

            if (button && desktopProfileButton) {

                button.addEventListener('click', function () {
                    desktopProfileButton.click();
                });

            } else if (button) {

                button.disabled = true;
            }
        }
    );
}


// Update the profile photo on mobile.
function syncMobileProfilePhoto() {

    const navProfileImage = document.querySelector(
        '.sg-mobile-profile-image'
    );

    const settingsProfileImage = document.getElementById(
        'sg-settings-photo-preview'
    );

    const desktopProfileImage = document.querySelector(
        'aside img[alt="Profile Picture"]'
    );


    // Update both mobile profile photos.
    function updateImages(imageUrl) {

        if (!imageUrl) {
            return;
        }

        if (navProfileImage) {
            navProfileImage.src = imageUrl;
        }

        if (settingsProfileImage) {
            settingsProfileImage.src = imageUrl;
        }
    }


    if (desktopProfileImage) {

        updateImages(desktopProfileImage.src);


        // When user.js changes the photo,
        // also update the mobile views.
        const observer = new MutationObserver(
            function () {

                updateImages(desktopProfileImage.src);
            }
        );

        observer.observe(desktopProfileImage, {
            attributes: true,
            attributeFilter: ['src']
        });

        return;
    }


    // Standalone pages may not have a sidebar navigation.
    fetch('/api/profile-photo/status')

        .then(function (response) {

            if (!response.ok) {
                return null;
            }

            return response.json();
        })

        .then(function (data) {

            if (
                data &&
                data.hasPhoto
            ) {
                updateImages(
                    '/api/profile-photo/image'
                );
            }
        })

        .catch(function (error) {

            console.error(
                'Could not load mobile profile photo.',
                error
            );
        });
}
