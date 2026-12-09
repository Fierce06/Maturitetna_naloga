
// Display the username and edit the profile photo.
document.addEventListener('DOMContentLoaded', function () {
    setupUserProfile();
});

function setupUserProfile() {
    const userNameElements = document.querySelectorAll('#user-name');
    const profileImages = Array.from(document.querySelectorAll('img[alt="Profile Picture"]'));

    // If the page does not have a profile, the rest of the code does not need to run.
    if (userNameElements.length === 0 && profileImages.length === 0) {
        return;
    }

    // The shared CSS file ensures a consistent appearance across all pages.
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = '/profile-avatar.css';
    document.head.appendChild(css);

    // Variables for the current photo-editing state.
    const defaultImages = new Map();
    let isLoggedIn = false;
    let hasProfilePhoto = false;
    let selectedImage = null;
    let objectUrl = null;
    let zoom = 1;
    let offsetX = 0;
    let offsetY = 0;
    let previousFocus = null;
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let isSaving = false;
    let noticeTimer = null;

    // Turn the image in the navigation into a profile-editing button.
    profileImages.forEach(function (image) {
        defaultImages.set(image, image.getAttribute('src'));
        image.classList.add('sg-avatar-image');

        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'sg-avatar-trigger';
        button.setAttribute('aria-label', 'Change profile photo');
        button.title = 'Change profile photo';

        image.parentNode.insertBefore(button, image);
        button.appendChild(image);

        const cameraIcon = document.createElement('span');
        cameraIcon.className = 'sg-avatar-camera';
        cameraIcon.setAttribute('aria-hidden', 'true');
        cameraIcon.innerHTML = '<i class="bi bi-camera-fill"></i>';
        button.appendChild(cameraIcon);

        button.addEventListener('click', openModal);
    });

    // Create the modal once and use it for all profile pictures.
    const modal = document.createElement('div');
    modal.className = 'sg-photo-modal';
    modal.id = 'sg-photo-modal';
    modal.hidden = true;
    modal.innerHTML = `
        <div class="sg-photo-backdrop" data-photo-close="true"></div>
        <section class="sg-photo-dialog" role="dialog" aria-modal="true" aria-labelledby="sg-photo-title" tabindex="-1">
            <header class="sg-photo-header">
                <div>
                    <h2 class="sg-photo-title" id="sg-photo-title">Your profile photo</h2>
                    <p class="sg-photo-subtitle">Make your StudyGraph account feel more like you. Your photo will appear across the app.</p>
                </div>
                <button class="sg-photo-close" type="button" data-photo-close="true" aria-label="Close dialog"><i class="bi bi-x-lg"></i></button>
            </header>
            <div class="sg-photo-content">
                <div class="sg-photo-preview-card">
                    <div class="sg-photo-stage-wrap">
                        <div class="sg-photo-stage" id="sg-photo-stage">
                            <img id="sg-photo-current" alt="Current profile photo">
                            <canvas id="sg-photo-canvas" width="512" height="512" class="sg-photo-hidden" aria-label="Photo crop preview"></canvas>
                        </div>
                    </div>
                    <p class="sg-photo-preview-label">Profile preview</p>
                    <p class="sg-photo-preview-help" id="sg-photo-preview-help">Your new photo will look like this in your sidebar.</p>
                </div>
                <div>
                    <div class="sg-photo-drop" id="sg-photo-drop">
                        <span class="sg-photo-upload-icon"><i class="bi bi-cloud-arrow-up"></i></span>
                        <strong>Choose a photo you love</strong>
                        <p>Drop an image here, or browse your files.<br>JPG, PNG, WebP · up to 5 MB</p>
                        <button class="sg-photo-select" type="button" id="sg-photo-choose"><i class="bi bi-image"></i> Choose photo</button>
                        <input id="sg-photo-file" type="file" accept="image/jpeg,image/png,image/webp" hidden>
                    </div>
                    <div class="sg-photo-zoom sg-photo-hidden" id="sg-photo-zoom-controls">
                        <label for="sg-photo-zoom">Adjust image <span>Drag to reposition</span></label>
                        <input id="sg-photo-zoom" type="range" min="1" max="2.5" step="0.05" value="1" aria-label="Zoom profile photo">
                    </div>
                    <p class="sg-photo-notice" id="sg-photo-notice" role="status" aria-live="polite">Your photo is only visible to your account in this app.</p>
                </div>
            </div>
            <footer class="sg-photo-footer">
                <button type="button" class="sg-photo-button sg-photo-remove" id="sg-photo-remove"><i class="bi bi-trash3"></i> Remove photo</button>
                <div class="sg-photo-footer-right">
                    <button type="button" class="sg-photo-button sg-photo-cancel" data-photo-close="true">Cancel</button>
                    <button type="button" class="sg-photo-button sg-photo-save" id="sg-photo-save" disabled><i class="bi bi-check2-circle"></i> Save photo</button>
                </div>
            </footer>
        </section>`;
    document.body.appendChild(modal);

    // Find the modal elements once so we do not have to search for them on every click.
    const dialog = modal.querySelector('.sg-photo-dialog');
    const imageStage = modal.querySelector('#sg-photo-stage');
    const canvas = modal.querySelector('#sg-photo-canvas');
    const currentImage = modal.querySelector('#sg-photo-current');
    const canvasContext = canvas.getContext('2d');
    const fileInput = modal.querySelector('#sg-photo-file');
    const chooseButton = modal.querySelector('#sg-photo-choose');
    const dropZone = modal.querySelector('#sg-photo-drop');
    const zoomSlider = modal.querySelector('#sg-photo-zoom');
    const zoomControls = modal.querySelector('#sg-photo-zoom-controls');
    const previewHelp = modal.querySelector('#sg-photo-preview-help');
    const noticeElement = modal.querySelector('#sg-photo-notice');
    const saveButton = modal.querySelector('#sg-photo-save');
    const removeButton = modal.querySelector('#sg-photo-remove');

    // Brief notification after a successful save or removal.
    const toast = document.createElement('div');
    toast.className = 'sg-photo-toast';
    toast.hidden = true;
    toast.setAttribute('role', 'status');
    document.body.appendChild(toast);

    // Display information or errors inside the modal.
    function showMessage(text, type) {
        noticeElement.textContent = text;
        noticeElement.className = 'sg-photo-notice' + (type ? ` is-${type}` : '');
    }

    function showToast(text) {
        toast.textContent = '✓ ' + text;
        toast.hidden = false;

        clearTimeout(noticeTimer);
        noticeTimer = setTimeout(function () {
            toast.hidden = true;
        }, 3500);
    }

    // Display the photo in all navigation bars on the page.
    function updateProfileImages(url) {
        profileImages.forEach(function (image) {
            image.src = url || defaultImages.get(image);
        });
    }

    // Open the modal and reset any previous editing state.
    function openModal() {
        previousFocus = document.activeElement;
        selectedImage = null;
        zoom = 1;
        offsetX = 0;
        offsetY = 0;
        zoomSlider.value = '1';
        fileInput.value = '';

        canvas.classList.add('sg-photo-hidden');
        currentImage.classList.remove('sg-photo-hidden');
        currentImage.src = profileImages.length ? profileImages[0].src : '';
        zoomControls.classList.add('sg-photo-hidden');
        previewHelp.textContent = 'Your new photo will look like this in your sidebar.';

        saveButton.disabled = true;
        removeButton.disabled = !hasProfilePhoto || !isLoggedIn;

        if (isLoggedIn) {
            showMessage('Drag a new image here to get started.');
        } else {
            showMessage('Log in to upload a profile photo.', 'error');
        }

        modal.hidden = false;
        document.body.style.overflow = 'hidden';
        dialog.focus();
    }

    function closeModal() {
        if (isSaving) {
            return;
        }

        modal.hidden = true;
        document.body.style.overflow = '';

        if (objectUrl) {
            URL.revokeObjectURL(objectUrl);
        }

        objectUrl = null;
        selectedImage = null;

        if (previousFocus && previousFocus.focus) {
            previousFocus.focus();
        }
    }

    // Restrict movement so the crop does not contain any empty space.
    function clampOffset() {
        if (!selectedImage) {
            return;
        }

        const previewSize = imageStage.getBoundingClientRect().width || 200;
        const baseScale = Math.max(
            previewSize / selectedImage.naturalWidth,
            previewSize / selectedImage.naturalHeight
        );
        const imageScale = baseScale * zoom;
        const scaledWidth = selectedImage.naturalWidth * imageScale;
        const scaledHeight = selectedImage.naturalHeight * imageScale;
        const maxOffsetX = Math.max(0, (scaledWidth - previewSize) / 2);
        const maxOffsetY = Math.max(0, (scaledHeight - previewSize) / 2);

        offsetX = Math.max(-maxOffsetX, Math.min(maxOffsetX, offsetX));
        offsetY = Math.max(-maxOffsetY, Math.min(maxOffsetY, offsetY));
    }

    // Draw the photo on the canvas with a 512 × 512 crop.
    function drawCrop() {
        if (!selectedImage) {
            return;
        }

        clampOffset();

        const canvasSize = canvas.width;
        const previewSize = imageStage.getBoundingClientRect().width || 200;
        const baseScale = Math.max(
            canvasSize / selectedImage.naturalWidth,
            canvasSize / selectedImage.naturalHeight
        );
        const imageScale = baseScale * zoom;
        const scaledWidth = selectedImage.naturalWidth * imageScale;
        const scaledHeight = selectedImage.naturalHeight * imageScale;
        const x = (canvasSize - scaledWidth) / 2 + offsetX * canvasSize / previewSize;
        const y = (canvasSize - scaledHeight) / 2 + offsetY * canvasSize / previewSize;

        canvasContext.clearRect(0, 0, canvasSize, canvasSize);
        canvasContext.drawImage(selectedImage, x, y, scaledWidth, scaledHeight);
    }

    // Check the file format, size, and dimensions.
    function loadFile(file) {
        if (!isLoggedIn) {
            showMessage('Log in to upload a profile photo.', 'error');
            return;
        }

        if (!file) {
            return;
        }

        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

        if (!allowedTypes.includes(file.type)) {
            showMessage('Please choose a JPG, PNG or WebP image.', 'error');
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            showMessage('Photo must be smaller than 5 MB.', 'error');
            return;
        }

        if (objectUrl) {
            URL.revokeObjectURL(objectUrl);
        }

        objectUrl = URL.createObjectURL(file);
        const image = new Image();

        image.onload = function () {
            if (image.naturalWidth < 64 || image.naturalHeight < 64) {
                showMessage('Please select a photo that is at least 64 × 64 pixels.', 'error');
                return;
            }

            selectedImage = image;
            zoom = 1;
            offsetX = 0;
            offsetY = 0;
            zoomSlider.value = '1';

            currentImage.classList.add('sg-photo-hidden');
            canvas.classList.remove('sg-photo-hidden');
            zoomControls.classList.remove('sg-photo-hidden');
            previewHelp.textContent = 'Drag to reposition and adjust the zoom before saving.';
            saveButton.disabled = false;

            drawCrop();
            showMessage('Looks good! Adjust your crop and click Save photo.', 'success');
        };

        image.onerror = function () {
            showMessage('Could not read this image. Please choose another file.', 'error');
        };

        image.src = objectUrl;
    }

    // Disable the buttons while sending the request to prevent duplicate submissions.
    function setSaving(value) {
        isSaving = value;
        saveButton.disabled = value || !selectedImage;
        removeButton.disabled = value || !hasProfilePhoto;
        chooseButton.disabled = value;

        if (value) {
            saveButton.innerHTML = '<i class="bi bi-arrow-repeat"></i> Saving...';
        } else {
            saveButton.innerHTML = '<i class="bi bi-check2-circle"></i> Save photo';
        }
    }

    // Send the cropped photo to the Node.js server.
    async function savePhoto() {
        if (!selectedImage || isSaving || !isLoggedIn) {
            return;
        }

        setSaving(true);
        showMessage('Saving your new profile photo...');

        try {
            drawCrop();
            const imageData = canvas.toDataURL('image/jpeg', 0.87);

            const response = await fetch('/api/profile-photo', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ imageData })
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.error || 'Could not save profile photo.');
            }

            hasProfilePhoto = true;
            updateProfileImages('/api/profile-photo/image?t=' + Date.now());
            setSaving(false);
            closeModal();
            showToast('Profile photo updated!');
        } catch (error) {
            showMessage(error.message || 'An error occurred while saving.', 'error');
            setSaving(false);
        }
    }

    // Delete the photo from the server and restore the default image.
    async function removePhoto() {
        if (!hasProfilePhoto || isSaving || !isLoggedIn) {
            return;
        }

        setSaving(true);

        try {
            const response = await fetch('/api/profile-photo', {
                method: 'DELETE'
            });
            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.error || 'Could not remove photo.');
            }

            hasProfilePhoto = false;
            updateProfileImages(null);
            setSaving(false);
            closeModal();
            showToast('Profile photo removed.');
        } catch (error) {
            showMessage(error.message || 'An error occurred while removing the photo.', 'error');
            setSaving(false);
        }
    }

    // File selection, drag and drop, and photo zoom.
    chooseButton.addEventListener('click', function () {
        fileInput.click();
    });

    fileInput.addEventListener('change', function () {
        loadFile(fileInput.files[0]);
    });

    ['dragenter', 'dragover'].forEach(function (eventType) {
        dropZone.addEventListener(eventType, function (event) {
            event.preventDefault();
            dropZone.classList.add('is-dragging');
        });
    });

    ['dragleave', 'drop'].forEach(function (eventType) {
        dropZone.addEventListener(eventType, function (event) {
            event.preventDefault();
            dropZone.classList.remove('is-dragging');
        });
    });

    dropZone.addEventListener('drop', function (event) {
        if (event.dataTransfer && event.dataTransfer.files.length) {
            loadFile(event.dataTransfer.files[0]);
        }
    });

    zoomSlider.addEventListener('input', function () {
        zoom = Number(zoomSlider.value);
        drawCrop();
    });

    // Moving the crop works with both a mouse and a touch screen.
    canvas.addEventListener('pointerdown', function (event) {
        if (!selectedImage) {
            return;
        }

        isDragging = true;
        lastX = event.clientX;
        lastY = event.clientY;
        canvas.setPointerCapture(event.pointerId);
    });

    canvas.addEventListener('pointermove', function (event) {
        if (!isDragging || !selectedImage) {
            return;
        }

        offsetX += event.clientX - lastX;
        offsetY += event.clientY - lastY;
        lastX = event.clientX;
        lastY = event.clientY;
        drawCrop();
    });

    ['pointerup', 'pointercancel'].forEach(function (eventType) {
        canvas.addEventListener(eventType, function () {
            isDragging = false;
        });
    });

    // Buttons for saving, removing, and closing the modal.
    saveButton.addEventListener('click', savePhoto);
    removeButton.addEventListener('click', removePhoto);

    modal.addEventListener('click', function (event) {
        if (event.target.closest('[data-photo-close="true"]')) {
            closeModal();
        }
    });

    // Close the modal with Escape; keep the Tab key focus inside the window.
    document.addEventListener('keydown', function (event) {
        if (modal.hidden) {
            return;
        }

        if (event.key === 'Escape') {
            event.preventDefault();
            closeModal();
        }

        if (event.key === 'Tab') {
            const focusableControls = Array.from(dialog.querySelectorAll(
                'button:not([disabled]),input:not([disabled]):not([hidden])'
            ));

            const visibleControls = focusableControls.filter(function (element) {
                return element.offsetParent !== null;
            });

            if (visibleControls.length === 0) {
                return;
            }

            const firstControl = visibleControls[0];
            const lastControl = visibleControls[visibleControls.length - 1];

            if (event.shiftKey && document.activeElement === firstControl) {
                event.preventDefault();
                lastControl.focus();
            } else if (!event.shiftKey && document.activeElement === lastControl) {
                event.preventDefault();
                firstControl.focus();
            }
        }
    });

    // When the page loads, check the login status, username, and existing photo.
    async function loadProfile() {
        try {
            const response = await fetch('/api/auth/me');

            if (!response.ok) {
                return;
            }

            const data = await response.json();
            isLoggedIn = true;
            const username = data.username || 'User name';

            userNameElements.forEach(function (element) {
                element.textContent = username;
            });

            const photoStatusResponse = await fetch('/api/profile-photo/status');

            if (!photoStatusResponse.ok) {
                return;
            }

            const photoStatus = await photoStatusResponse.json();
            hasProfilePhoto = Boolean(photoStatus.hasPhoto);

            if (hasProfilePhoto) {
                updateProfileImages('/api/profile-photo/image');
            }
        } catch (error) {
            console.error('Could not load user profile.', error);
        }
    }

    loadProfile();
}

// The existing logout function remains unchanged from the original project.
function logout() {
    $.ajax({
        // Where the request is sent
        url: '/api/auth/logout',
        // Request method
        method: 'POST',

        success: function (response) {
            window.location = '/login';
        },
        error: function (xhr) {
            // Here you receive 409, 400, and 500 status codes
            const msg = xhr.responseJSON?.error || `Napaka: ${xhr.status} ${xhr.statusText}`;
            $('#admin-error').text(`${msg}`);
            $('.admin-success').hide();
            $('#admin-error').show();
        }
    });
}
