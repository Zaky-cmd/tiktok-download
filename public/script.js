const form = document.getElementById('downloadForm');
const urlInput = document.getElementById('urlInput');
const errorMessage = document.getElementById('errorMessage');
const loadingBox = document.getElementById('loading');

// Layout sections
const featuresSection = document.getElementById('featuresSection');
const resultBox = document.getElementById('resultBox');

// Video Elements
const previewVideo = document.getElementById('previewVideo');
const authorAvatar = document.getElementById('authorAvatar');
const authorName = document.getElementById('authorName');
const videoDesc = document.getElementById('videoDesc');

let currentVideoData = null;

// Handle Paste Auto-Fetch
urlInput.addEventListener('paste', () => {
    setTimeout(() => {
        const url = urlInput.value.trim();
        if (url.includes('tiktok.com')) {
            fetchVideoData(url);
        }
    }, 100);
});

// Handle Manual Form Submit
form.addEventListener('submit', (e) => {
    e.preventDefault();
    const url = urlInput.value.trim();
    if (url) {
        fetchVideoData(url);
    } else {
        showError('Please enter a TikTok URL');
    }
});

// Fetch Data from Backend API
async function fetchVideoData(url) {
    resetUI();
    showLoading(true);

    try {
        const response = await fetch('/api/download', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url })
        });

        const data = await response.json();

        if (!response.ok || data.error) {
            throw new Error(data.error || 'Failed to fetch video. Is the link correct?');
        }

        currentVideoData = data;
        renderResult(data);

    } catch (error) {
        showError(error.message);
    } finally {
        showLoading(false);
    }
}

// Render Data to UI
function renderResult(data) {
    // Hide feature cards, show result
    featuresSection.classList.add('hidden');
    resultBox.classList.remove('hidden');

    // Set media
    previewVideo.src = data.noWatermark;
    previewVideo.poster = data.cover;

    // Set author info
    authorAvatar.src = data.authorAvatar;
    authorName.innerText = `@${data.author}`;
    videoDesc.innerText = data.title;
}

// Triggered by Download buttons
function downloadFile(type, format) {
    if (!currentVideoData) return;

    let targetUrl = '';
    if (type === 'noWatermark') targetUrl = currentVideoData.noWatermark;
    if (type === 'watermark') targetUrl = currentVideoData.watermark;
    if (type === 'audio') targetUrl = currentVideoData.audio;

    // Use proxy route to force download instead of open in new tab
    const proxyUrl = `/api/proxy-download?url=${encodeURIComponent(targetUrl)}&type=${format}`;
    
    const a = document.createElement('a');
    a.href = proxyUrl;
    a.setAttribute('download', '');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}

// Helpers
function showLoading(isLoading) {
    if (isLoading) {
        loadingBox.classList.remove('hidden');
        featuresSection.classList.add('hidden');
        resultBox.classList.add('hidden');
        errorMessage.innerText = '';
    } else {
        loadingBox.classList.add('hidden');
    }
}

function showError(msg) {
    errorMessage.innerText = msg;
    featuresSection.classList.remove('hidden');
    resultBox.classList.add('hidden');
}

function resetUI() {
    errorMessage.innerText = '';
    previewVideo.pause();
    previewVideo.src = '';
    resultBox.classList.add('hidden');
}