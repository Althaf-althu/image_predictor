document.addEventListener('DOMContentLoaded', () => {
    const dropzone = document.getElementById('dropzone');
    const fileInput = document.getElementById('fileInput');
    const previewContainer = document.getElementById('previewContainer');
    const imagePreview = document.getElementById('imagePreview');
    const clearButton = document.getElementById('clearButton');
    const loading = document.getElementById('loading');
    const results = document.getElementById('results');
    const predictionList = document.getElementById('predictionList');
    const errorContainer = document.getElementById('error');
    const errorMessage = document.getElementById('errorMessage');

    // --- Event Listeners ---

    // Click to upload
    dropzone.addEventListener('click', () => fileInput.click());

    // Drag and drop
    dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.classList.add('dragover');
    });

    dropzone.addEventListener('dragleave', () => {
        dropzone.classList.remove('dragover');
    });

    dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('dragover');
        
        if (e.dataTransfer.files.length > 0) {
            handleFile(e.dataTransfer.files[0]);
        }
    });

    // File input change
    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleFile(e.target.files[0]);
        }
    });

    // Clear button
    clearButton.addEventListener('click', () => {
        resetUI();
    });

    // --- Core Functions ---

    function handleFile(file) {
        // Validate file type
        const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
        if (!validTypes.includes(file.type)) {
            showError('Invalid file type. Please upload a JPG, PNG, or WEBP image.');
            return;
        }

        // Show preview
        const reader = new FileReader();
        reader.onload = (e) => {
            imagePreview.src = e.target.result;
            dropzone.classList.add('hidden');
            previewContainer.classList.remove('hidden');
            
            // Upload to API
            uploadImage(file);
        };
        reader.readAsDataURL(file);
    }

    async function uploadImage(file) {
        // Reset state
        hideError();
        results.classList.add('hidden');
        loading.classList.remove('hidden');
        predictionList.innerHTML = '';

        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await fetch('/predict', {
                method: 'POST',
                body: formData
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || 'Failed to predict image');
            }

            const data = await response.json();
            displayResults(data.predictions);

        } catch (error) {
            showError(error.message);
        } finally {
            loading.classList.add('hidden');
        }
    }

    function displayResults(predictions) {
        results.classList.remove('hidden');
        
        predictions.forEach((pred, index) => {
            const li = document.createElement('li');
            li.className = 'prediction-item';
            
            // Add slight delay to each item's animation for a cascading effect
            li.style.animation = `fadeIn 0.5s ease ${index * 0.1}s forwards`;
            li.style.opacity = '0'; // Initial state for animation

            li.innerHTML = `
                <div class="prediction-content">
                    <span class="prediction-class">${pred.class}</span>
                    <span class="prediction-conf">${pred.confidence.toFixed(1)}%</span>
                </div>
                <div class="prediction-bar" style="width: 0%"></div>
            `;
            
            predictionList.appendChild(li);

            // Trigger the bar animation after a tiny delay
            setTimeout(() => {
                li.querySelector('.prediction-bar').style.width = `${pred.confidence}%`;
            }, 50 + (index * 100));
        });
    }

    function resetUI() {
        fileInput.value = '';
        imagePreview.src = '';
        dropzone.classList.remove('hidden');
        previewContainer.classList.add('hidden');
        results.classList.add('hidden');
        hideError();
    }

    function showError(msg) {
        errorMessage.textContent = msg;
        errorContainer.classList.remove('hidden');
    }

    function hideError() {
        errorContainer.classList.add('hidden');
        errorMessage.textContent = '';
    }
});
