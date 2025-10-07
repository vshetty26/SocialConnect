// Firebase Configuration - REPLACE WITH YOUR CONFIG
const firebaseConfig = {
    apiKey: "AIzaSyD-1MI0xhWOt28yl1qjHKxgkrrwzW-yZJI",
    authDomain: "social-post-eb014.firebaseapp.com",
    projectId: "social-post-eb014",
    storageBucket: "social-post-eb014.firebasestorage.app",
    messagingSenderId: "638955755333",
    appId: "1:638955755333:web:fec3deb46f853d15d8d02c",
    measurementId: "G-H4FZD9MVHG"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const database = firebase.database();

// ========================================
// GLOBAL VARIABLES
// ========================================
let currentUser = null;
let selectedImageBase64 = null;
let selectedImageInfo = null;
let allPosts = [];
let currentFilter = 'all';
let scheduleChecker = null;

// ========================================
// DOM ELEMENTS
// ========================================
const elements = {};

function getElements() {
    // Auth elements
    elements.authSection = document.getElementById('auth-section');
    elements.mainApp = document.getElementById('main-app');
    elements.loginTab = document.getElementById('login-tab');
    elements.signupTab = document.getElementById('signup-tab');
    elements.authForm = document.getElementById('auth-form');
    elements.emailInput = document.getElementById('email');
    elements.passwordInput = document.getElementById('password');
    elements.confirmPasswordGroup = document.getElementById('confirm-password-group');
    elements.confirmPasswordInput = document.getElementById('confirm-password');
    elements.authButton = document.getElementById('auth-button');
    elements.authButtonText = document.getElementById('auth-button-text');
    elements.authLoading = document.getElementById('auth-loading');
    elements.authError = document.getElementById('auth-error');
    elements.userEmail = document.getElementById('user-email');
    elements.logoutBtn = document.getElementById('logout-btn');
    
    // Post creation elements
    elements.createPostForm = document.getElementById('create-post-form');
    elements.postContent = document.getElementById('post-content');
    elements.charCount = document.getElementById('char-count');
    elements.scheduleDateTime = document.getElementById('schedule-datetime');
    
    // Image upload elements (NEW APPROACH)
    elements.imageInput = document.getElementById('image-input');
    elements.uploadButton = document.getElementById('upload-button');
    elements.imagePreviewContainer = document.getElementById('image-preview-container');
    elements.previewImage = document.getElementById('preview-image');
    elements.imageName = document.getElementById('image-name');
    elements.imageSize = document.getElementById('image-size');
    elements.removeImageBtn = document.getElementById('remove-image');
    
    // Post elements
    elements.postButton = document.getElementById('post-button');
    elements.postButtonText = document.getElementById('post-button-text');
    elements.postLoading = document.getElementById('post-loading');
    elements.postsContainer = document.getElementById('posts-container');
    elements.postsLoading = document.getElementById('posts-loading');
    elements.noPosts = document.getElementById('no-posts');
    
    // Filter elements
    elements.allTab = document.getElementById('all-tab');
    elements.scheduledTab = document.getElementById('scheduled-tab');
    elements.publishedTab = document.getElementById('published-tab');
    elements.failedTab = document.getElementById('failed-tab');
    elements.allCount = document.getElementById('all-count');
    elements.scheduledCount = document.getElementById('scheduled-count');
    elements.publishedCount = document.getElementById('published-count');
    elements.failedCount = document.getElementById('failed-count');
    
    // Modal elements
    elements.imageModal = document.getElementById('image-modal');
    elements.modalOverlay = document.getElementById('modal-overlay');
    elements.modalImage = document.getElementById('modal-image');
    elements.closeModal = document.getElementById('close-modal');
    
    // Toast elements
    elements.successToast = document.getElementById('success-toast');
    elements.toastMessage = document.getElementById('toast-message');
}

// ========================================
// INITIALIZATION
// ========================================
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Social Media Post Scheduler - Image Upload COMPLETELY REWRITTEN!');
    
    getElements();
    setupEventListeners();
    
    // Authentication state listener
    auth.onAuthStateChanged((user) => {
        if (user) {
            currentUser = user;
            console.log('👤 User authenticated:', user.email);
            showMainApp();
            setMinDateTime();
            loadPosts();
            startScheduleChecker();
        } else {
            currentUser = null;
            console.log('👤 User logged out');
            showAuthSection();
            stopScheduleChecker();
        }
    });
});

// ========================================
// EVENT LISTENERS SETUP
// ========================================
function setupEventListeners() {
    // Authentication
    if (elements.loginTab) elements.loginTab.addEventListener('click', () => switchAuthMode(true));
    if (elements.signupTab) elements.signupTab.addEventListener('click', () => switchAuthMode(false));
    if (elements.authForm) elements.authForm.addEventListener('submit', handleAuth);
    if (elements.logoutBtn) elements.logoutBtn.addEventListener('click', () => auth.signOut());
    
    // Character counter
    if (elements.postContent) {
        elements.postContent.addEventListener('input', updateCharCounter);
    }
    
    // CREATE POST FORM
    if (elements.createPostForm) {
        elements.createPostForm.addEventListener('submit', handleCreatePost);
    }
    
    // ========================================
    // IMAGE UPLOAD - COMPLETELY NEW APPROACH
    // ========================================
    
    // Upload button click - triggers file input
    if (elements.uploadButton) {
        elements.uploadButton.addEventListener('click', function() {
            console.log('📁 Upload button clicked - opening file picker...');
            if (elements.imageInput) {
                elements.imageInput.click();
            }
        });
    }
    
    // File input change - handles file selection
    // File input change - handles file selection
if (elements.imageInput) {
    elements.imageInput.addEventListener('change', function(e) {
        const files = e.target.files;
        console.log('📁 Files selected:', files.length);
        
        if (files && files.length > 0) {
            const selectedFile = files[0];
            console.log('📁 Selected file details:', {
                name: selectedFile.name,
                size: selectedFile.size,
                type: selectedFile.type,
                lastModified: selectedFile.lastModified
            });
            handleImageSelection(selectedFile);
        }
    });
}

    
    // Drag and drop on upload button
    if (elements.uploadButton) {
        elements.uploadButton.addEventListener('dragover', function(e) {
            e.preventDefault();
            this.classList.add('dragover');
        });
        
        elements.uploadButton.addEventListener('dragleave', function(e) {
            e.preventDefault();
            this.classList.remove('dragover');
        });
        
        elements.uploadButton.addEventListener('drop', function(e) {
            e.preventDefault();
            this.classList.remove('dragover');
            
            const files = e.dataTransfer.files;
            console.log('📁 Files dropped:', files.length);
            
            if (files && files.length > 0) {
                handleImageSelection(files);
            }
        });
    }
    
    // Remove image button
    if (elements.removeImageBtn) {
        elements.removeImageBtn.addEventListener('click', function() {
            clearSelectedImage();
        });
    }
    
    // Filter tabs
    const filterTabs = [elements.allTab, elements.scheduledTab, elements.publishedTab, elements.failedTab];
    filterTabs.forEach(tab => {
        if (tab) {
            tab.addEventListener('click', function() {
                document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
                this.classList.add('active');
                currentFilter = this.dataset.filter;
                renderFilteredPosts();
            });
        }
    });
    
    // Modal close
    if (elements.closeModal) elements.closeModal.addEventListener('click', closeImageModal);
    if (elements.modalOverlay) elements.modalOverlay.addEventListener('click', closeImageModal);
    
    // Keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeImageModal();
        }
    });
}

// ========================================
// IMAGE UPLOAD FUNCTIONS - COMPLETELY NEW
// ========================================
function handleImageSelection(file) {
    console.log('🖼️ Processing image - RAW FILE OBJECT:', file);
    console.log('🖼️ File properties:', {
        name: file?.name || 'NO NAME',
        size: file?.size || 'NO SIZE', 
        type: file?.type || 'NO TYPE',
        constructor: file?.constructor?.name || 'NO CONSTRUCTOR',
        keys: Object.keys(file || {})
    });
    
    // Check if file is actually a File object
    if (!(file instanceof File)) {
        console.error('❌ Not a File object! Got:', typeof file);
        showToast('❌ Invalid file selected. Please try again.', 'error');
        return;
    }
    
    // Continue with existing validation...
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
        console.log('❌ Invalid file type:', file.type, 'Allowed:', allowedTypes);
        showToast('❌ Please select an image file (JPEG, PNG, GIF, or WebP)', 'error');
        return;
    }
    
    // Store file info
    selectedImageInfo = {
        name: file.name,
        size: file.size,
        type: file.type,
        sizeFormatted: formatFileSize(file.size)
    };
    
    // Convert to Base64
    const reader = new FileReader();
    
    reader.onload = function(e) {
        try {
            selectedImageBase64 = e.target.result;
            console.log('✅ Image converted to base64 successfully');
            
            // Update UI
            showImagePreview();
            showToast('✅ Image loaded successfully!');
            
        } catch (error) {
            console.error('❌ Error processing image:', error);
            showToast('❌ Error processing image. Please try again.', 'error');
        }
    };
    
    reader.onerror = function(error) {
        console.error('❌ FileReader error:', error);
        showToast('❌ Error reading file. Please try again.', 'error');
    };
    
    // Start reading
    reader.readAsDataURL(file);
}

function showImagePreview() {
    if (!selectedImageBase64 || !selectedImageInfo) return;
    
    // Update preview image
    if (elements.previewImage) {
        elements.previewImage.src = selectedImageBase64;
    }
    
    // Update file info
    if (elements.imageName) {
        elements.imageName.textContent = selectedImageInfo.name;
    }
    
    if (elements.imageSize) {
        elements.imageSize.textContent = selectedImageInfo.sizeFormatted;
    }
    
    // Show preview, hide upload button
    if (elements.imagePreviewContainer) {
        elements.imagePreviewContainer.classList.remove('hidden');
    }
    
    if (elements.uploadButton) {
        elements.uploadButton.classList.add('hidden');
    }
    
    console.log('🖼️ Image preview displayed');
}

function clearSelectedImage() {
    selectedImageBase64 = null;
    selectedImageInfo = null;
    
    // Reset file input
    if (elements.imageInput) {
        elements.imageInput.value = '';
    }
    
    // Hide preview, show upload button
    if (elements.imagePreviewContainer) {
        elements.imagePreviewContainer.classList.add('hidden');
    }
    
    if (elements.uploadButton) {
        elements.uploadButton.classList.remove('hidden');
    }
    
    console.log('🗑️ Image cleared');
}

// ========================================
// AUTHENTICATION FUNCTIONS
// ========================================
let isLoginMode = true;

function switchAuthMode(loginMode) {
    isLoginMode = loginMode;
    
    if (loginMode) {
        if (elements.loginTab) elements.loginTab.classList.add('active');
        if (elements.signupTab) elements.signupTab.classList.remove('active');
        if (elements.confirmPasswordGroup) elements.confirmPasswordGroup.classList.add('hidden');
        if (elements.authButtonText) elements.authButtonText.textContent = 'Login';
    } else {
        if (elements.signupTab) elements.signupTab.classList.add('active');
        if (elements.loginTab) elements.loginTab.classList.remove('active');
        if (elements.confirmPasswordGroup) elements.confirmPasswordGroup.classList.remove('hidden');
        if (elements.authButtonText) elements.authButtonText.textContent = 'Sign Up';
    }
    
    clearAuthError();
}

async function handleAuth(e) {
    e.preventDefault();
    
    const email = elements.emailInput?.value.trim();
    const password = elements.passwordInput?.value;
    
    if (!email || !password) {
        showAuthError('Please fill in all fields');
        return;
    }
    
    if (!isLoginMode) {
        const confirmPassword = elements.confirmPasswordInput?.value;
        if (password !== confirmPassword) {
            showAuthError('Passwords do not match');
            return;
        }
        if (password.length < 6) {
            showAuthError('Password must be at least 6 characters');
            return;
        }
    }
    
    showAuthLoading(true);
    clearAuthError();
    
    try {
        if (isLoginMode) {
            await auth.signInWithEmailAndPassword(email, password);
        } else {
            await auth.createUserWithEmailAndPassword(email, password);
        }
        
        if (elements.authForm) {
            elements.authForm.reset();
        }
        
    } catch (error) {
        showAuthError(getAuthErrorMessage(error.code));
        console.error('Authentication error:', error);
    }
    
    showAuthLoading(false);
}

function showAuthSection() {
    if (elements.authSection) elements.authSection.classList.remove('hidden');
    if (elements.mainApp) elements.mainApp.classList.add('hidden');
}

function showMainApp() {
    if (elements.authSection) elements.authSection.classList.add('hidden');
    if (elements.mainApp) elements.mainApp.classList.remove('hidden');
    if (elements.userEmail && currentUser) {
        elements.userEmail.textContent = currentUser.email;
    }
}

function showAuthLoading(loading) {
    if (elements.authButton) elements.authButton.disabled = loading;
    
    if (loading) {
        if (elements.authButtonText) elements.authButtonText.classList.add('hidden');
        if (elements.authLoading) elements.authLoading.classList.remove('hidden');
    } else {
        if (elements.authButtonText) elements.authButtonText.classList.remove('hidden');
        if (elements.authLoading) elements.authLoading.classList.add('hidden');
    }
}

function showAuthError(message) {
    if (elements.authError) {
        elements.authError.textContent = message;
        elements.authError.classList.remove('hidden');
    }
}

function clearAuthError() {
    if (elements.authError) {
        elements.authError.classList.add('hidden');
    }
}

function getAuthErrorMessage(errorCode) {
    switch (errorCode) {
        case 'auth/user-not-found':
        case 'auth/wrong-password':
            return 'Invalid email or password';
        case 'auth/email-already-in-use':
            return 'Email is already registered';
        case 'auth/weak-password':
            return 'Password should be at least 6 characters';
        case 'auth/invalid-email':
            return 'Invalid email address';
        case 'auth/too-many-requests':
            return 'Too many failed attempts. Please try again later';
        default:
            return 'Authentication failed. Please try again';
    }
}

// ========================================
// POST CREATION FUNCTIONS
// ========================================
function updateCharCounter() {
    if (!elements.postContent || !elements.charCount) return;
    
    const count = elements.postContent.value.length;
    elements.charCount.textContent = count;
    
    if (count > 280) {
        elements.charCount.style.color = '#ff4757';
        elements.charCount.style.fontWeight = 'bold';
    } else {
        elements.charCount.style.color = '#666';
        elements.charCount.style.fontWeight = 'normal';
    }
}

function setMinDateTime() {
    if (!elements.scheduleDateTime) return;
    
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    
    const minDateTime = `${year}-${month}-${day}T${hours}:${minutes}`;
    elements.scheduleDateTime.min = minDateTime;
    
    // Set default to 1 hour from now
    const futureTime = new Date(now.getTime() + 60 * 60 * 1000);
    const futureYear = futureTime.getFullYear();
    const futureMonth = String(futureTime.getMonth() + 1).padStart(2, '0');
    const futureDay = String(futureTime.getDate()).padStart(2, '0');
    const futureHours = String(futureTime.getHours()).padStart(2, '0');
    const futureMinutes = String(futureTime.getMinutes()).padStart(2, '0');
    
    elements.scheduleDateTime.value = `${futureYear}-${futureMonth}-${futureDay}T${futureHours}:${futureMinutes}`;
}

async function handleCreatePost(e) {
    e.preventDefault();
    
    const content = elements.postContent?.value.trim();
    const scheduledTime = elements.scheduleDateTime?.value;
    
    if (!content) {
        showToast('Please add some content', 'error');
        return;
    }
    
    if (content.length > 280) {
        showToast('Content must be 280 characters or less', 'error');
        return;
    }
    
    if (!scheduledTime) {
        showToast('Please select a schedule time', 'error');
        return;
    }
    
    const selectedDate = new Date(scheduledTime);
    const now = new Date();
    
    if (selectedDate <= now) {
        showToast('Please select a future date and time', 'error');
        return;
    }
    
    showPostLoading(true);
    
    try {
        const post = {
            userId: currentUser.uid,
            userEmail: currentUser.email,
            userName: currentUser.displayName || currentUser.email.split('@'),
            content: content,
            imageData: selectedImageBase64,
            imageInfo: selectedImageInfo,
            scheduledTime: selectedDate.getTime(),
            createdAt: Date.now(),
            status: 'scheduled',
            publishedAt: null
        };
        
        console.log('💾 Saving post:', {
            hasImage: !!post.imageData,
            contentLength: post.content.length,
            scheduledTime: new Date(post.scheduledTime).toLocaleString()
        });
        
        await database.ref('posts').push(post);
        
        // Reset form
        if (elements.createPostForm) {
            elements.createPostForm.reset();
        }
        clearSelectedImage();
        setMinDateTime();
        updateCharCounter();
        
        showToast('Post scheduled successfully! 🎉');
        console.log('✅ Post saved successfully');
        
    } catch (error) {
        console.error('❌ Error creating post:', error);
        showToast('Failed to schedule post. Please try again.', 'error');
    }
    
    showPostLoading(false);
}

function showPostLoading(loading) {
    if (elements.postButton) elements.postButton.disabled = loading;
    
    if (loading) {
        if (elements.postButtonText) elements.postButtonText.classList.add('hidden');
        if (elements.postLoading) elements.postLoading.classList.remove('hidden');
    } else {
        if (elements.postButtonText) elements.postButtonText.classList.remove('hidden');
        if (elements.postLoading) elements.postLoading.classList.add('hidden');
    }
}

// ========================================
// POSTS LOADING AND RENDERING
// ========================================
function loadPosts() {
    if (!currentUser) return;
    
    if (elements.postsLoading) elements.postsLoading.classList.remove('hidden');
    if (elements.postsContainer) elements.postsContainer.classList.add('hidden');
    if (elements.noPosts) elements.noPosts.classList.add('hidden');
    
    database.ref('posts').orderByChild('userId').equalTo(currentUser.uid).on('value', (snapshot) => {
        if (elements.postsLoading) elements.postsLoading.classList.add('hidden');
        allPosts = [];
        
        if (!snapshot.exists()) {
            if (elements.noPosts) elements.noPosts.classList.remove('hidden');
            updateCounters();
            return;
        }
        
        snapshot.forEach((childSnapshot) => {
            allPosts.push({
                id: childSnapshot.key,
                ...childSnapshot.val()
            });
        });
        
        allPosts.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        updateCounters();
        renderFilteredPosts();
        if (elements.postsContainer) elements.postsContainer.classList.remove('hidden');
        
        console.log('📋 Posts loaded:', allPosts.length);
    });
}

function updateCounters() {
    const scheduled = allPosts.filter(post => post.status === 'scheduled').length;
    const published = allPosts.filter(post => post.status === 'published').length;
    const failed = allPosts.filter(post => post.status === 'failed').length;
    
    if (elements.allCount) elements.allCount.textContent = allPosts.length;
    if (elements.scheduledCount) elements.scheduledCount.textContent = scheduled;
    if (elements.publishedCount) elements.publishedCount.textContent = published;
    if (elements.failedCount) elements.failedCount.textContent = failed;
}

function renderFilteredPosts() {
    if (!elements.postsContainer) return;
    
    elements.postsContainer.innerHTML = '';
    
    let filteredPosts = allPosts;
    if (currentFilter !== 'all') {
        filteredPosts = allPosts.filter(post => post.status === currentFilter);
    }
    
    if (filteredPosts.length === 0) {
        if (elements.noPosts) elements.noPosts.classList.remove('hidden');
    } else {
        if (elements.noPosts) elements.noPosts.classList.add('hidden');
        filteredPosts.forEach(post => renderPost(post));
    }
}

function renderPost(post) {
    if (!elements.postsContainer || !post) return;
    
    // Safe username handling
    let userName = 'User';
    let userAvatar = 'U';
    
    try {
        if (post.userName && typeof post.userName === 'string' && post.userName.length > 0) {
            userName = post.userName;
            userAvatar = userName.charAt(0).toUpperCase();
        } else if (post.userEmail && typeof post.userEmail === 'string' && post.userEmail.includes('@')) {
            userName = post.userEmail.split('@');
            userAvatar = userName.charAt(0).toUpperCase();
        }
    } catch (error) {
        console.warn('Error processing username:', error);
        userName = 'Anonymous';
        userAvatar = 'A';
    }
    
    const createdTime = getTimeAgo(post.createdAt);
    
    let statusInfo = '';
    let timeInfo = '';
    let statusClass = '';
    
    if (post.status === 'scheduled') {
        const scheduledDate = new Date(post.scheduledTime);
        timeInfo = `📅 Scheduled: ${scheduledDate.toLocaleString()}`;
        statusInfo = '<span class="post-status scheduled">⏰ Scheduled</span>';
        statusClass = 'scheduled-post';
    } else if (post.status === 'published') {
        const publishedDate = new Date(post.publishedAt);
        timeInfo = `✅ Published: ${publishedDate.toLocaleString()}`;
        statusInfo = '<span class="post-status published">✅ Published</span>';
        statusClass = 'published-post';
    } else if (post.status === 'failed') {
        statusInfo = '<span class="post-status failed">❌ Failed</span>';
        statusClass = 'failed-post';
    }
    
    // Calculate time until scheduled
    let timeUntil = '';
    if (post.status === 'scheduled') {
        const now = Date.now();
        const scheduled = post.scheduledTime;
        const diff = scheduled - now;
        
        if (diff > 0) {
            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            
            if (days > 0) {
                timeUntil = `⏳ In ${days}d ${hours}h`;
            } else if (hours > 0) {
                timeUntil = `⏳ In ${hours}h ${minutes}m`;
            } else {
                timeUntil = `⏳ In ${minutes}m`;
            }
        }
    }
    
    const postElement = document.createElement('div');
    postElement.className = 'post-item fade-in';
    
    postElement.innerHTML = `
        <div class="post-header">
            <div class="post-avatar ${statusClass}">${userAvatar}</div>
            <div class="post-user-info">
                <h3 class="post-username">${escapeHtml(userName)}</h3>
                <p class="post-timestamp">Created ${createdTime}</p>
                <p class="post-schedule-time">${timeInfo}</p>
                ${timeUntil ? `<p class="time-until">${timeUntil}</p>` : ''}
            </div>
            <div class="post-status-area">
                ${statusInfo}
                ${post.status === 'scheduled' ? `<button class="btn-small btn-danger" onclick="deletePost('${post.id}')">🗑️ Delete</button>` : ''}
            </div>
        </div>
        <div class="post-content">${escapeHtml(post.content || '')}</div>
        ${post.imageData ? `
            <div class="post-image-wrapper">
                <img src="${post.imageData}" alt="Post image" class="post-image" onclick="openImageModal('${post.imageData}')">
                ${post.imageInfo ? `<div class="image-meta">${escapeHtml(post.imageInfo.name)} (${post.imageInfo.sizeFormatted})</div>` : ''}
            </div>
        ` : ''}
    `;
    
    elements.postsContainer.appendChild(postElement);
}

// ========================================
// DELETE POST FUNCTION
// ========================================
async function deletePost(postId) {
    if (confirm('Are you sure you want to delete this scheduled post?')) {
        try {
            await database.ref(`posts/${postId}`).remove();
            showToast('Post deleted successfully! 🗑️');
        } catch (error) {
            console.error('Error deleting post:', error);
            showToast('Failed to delete post. Please try again.', 'error');
        }
    }
}

// ========================================
// SCHEDULE CHECKER
// ========================================
function startScheduleChecker() {
    scheduleChecker = setInterval(async () => {
        const now = Date.now();
        
        try {
            const snapshot = await database.ref('posts')
                .orderByChild('userId')
                .equalTo(currentUser.uid)
                .once('value');
            
            if (snapshot.exists()) {
                const promises = [];
                snapshot.forEach((childSnapshot) => {
                    const post = childSnapshot.val();
                    const postId = childSnapshot.key;
                    
                    if (post.status === 'scheduled' && post.scheduledTime <= now) {
                        promises.push(publishPost(postId, post));
                    }
                });
                
                await Promise.all(promises);
            }
        } catch (error) {
            console.error('Error checking scheduled posts:', error);
        }
    }, 30000); // Check every 30 seconds
}

function stopScheduleChecker() {
    if (scheduleChecker) {
        clearInterval(scheduleChecker);
        scheduleChecker = null;
    }
}

async function publishPost(postId, post) {
    try {
        console.log(`📤 Publishing post: ${postId}`);
        
        const success = await simulatePostToSocialMedia(post);
        
        if (success) {
            await database.ref(`posts/${postId}`).update({
                status: 'published',
                publishedAt: Date.now()
            });
            showToast(`Post "${post.content.substring(0, 30)}..." published! 🎉`);
        } else {
            await database.ref(`posts/${postId}`).update({
                status: 'failed'
            });
            showToast(`Post "${post.content.substring(0, 30)}..." failed to publish`, 'error');
        }
    } catch (error) {
        console.error('Error publishing post:', error);
        await database.ref(`posts/${postId}`).update({
            status: 'failed'
        });
    }
}

// Simulate Social Media API Call
async function simulatePostToSocialMedia(post) {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));
    
    // Simulate 95% success rate
    return Math.random() < 0.95;
}

// ========================================
// UTILITY FUNCTIONS
// ========================================
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function getTimeAgo(timestamp) {
    if (!timestamp) return 'Just now';
    
    const now = Date.now();
    const diff = now - timestamp;
    
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (days > 0) {
        return `${days} day${days > 1 ? 's' : ''} ago`;
    } else if (hours > 0) {
        return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else if (minutes > 0) {
        return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    } else {
        return 'Just now';
    }
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showToast(message, type = 'success') {
    if (elements.successToast && elements.toastMessage) {
        elements.toastMessage.textContent = message;
        elements.successToast.className = `toast ${type === 'error' ? 'error-toast' : 'success-toast'}`;
        elements.successToast.classList.remove('hidden');
        
        setTimeout(() => {
            elements.successToast.classList.add('hidden');
        }, type === 'error' ? 5000 : 3000);
    } else {
        // Fallback to alert
        alert(message);
    }
}

// ========================================
// IMAGE MODAL FUNCTIONS
// ========================================
function openImageModal(imageData) {
    if (elements.imageModal && elements.modalImage) {
        elements.modalImage.src = imageData;
        elements.imageModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }
}

function closeImageModal() {
    if (elements.imageModal) {
        elements.imageModal.classList.add('hidden');
        document.body.style.overflow = 'auto';
    }
}

// ========================================
// CLEANUP
// ========================================
window.addEventListener('beforeunload', () => {
    if (database) {
        database.ref('posts').off();
    }
    stopScheduleChecker();
});
