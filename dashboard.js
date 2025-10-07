// Firebase Configuration - Using the same config as the main app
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
let contentChart = null;
let analyticsChart = null;

// ========================================
// DOM ELEMENTS
// ========================================
const elements = {};

function getElements() {
    // Auth elements
    elements.authSection = document.getElementById('auth-section');
    elements.mainDashboard = document.getElementById('main-dashboard');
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
    
    // Dashboard elements
    elements.navItems = document.querySelectorAll('.nav-item');
    
    // Toast elements
    elements.successToast = document.getElementById('success-toast');
    elements.toastMessage = document.getElementById('toast-message');
}

// ========================================
// INITIALIZATION
// ========================================
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Social Media Scheduler Dashboard Initialized');
    
    getElements();
    setupEventListeners();
    initializeCharts();
    
    // Authentication state listener
    auth.onAuthStateChanged((user) => {
        if (user) {
            currentUser = user;
            console.log('👤 User authenticated:', user.email);
            showMainDashboard();
        } else {
            currentUser = null;
            console.log('👤 User logged out');
            showAuthSection();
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
    
    // Navigation
    if (elements.navItems) {
        elements.navItems.forEach(item => {
            item.addEventListener('click', () => {
                // Remove active class from all items
                elements.navItems.forEach(navItem => {
                    navItem.classList.remove('active');
                });
                // Add active class to clicked item
                item.classList.add('active');
                
                // Handle view change
                const view = item.getAttribute('data-view');
                console.log('Switching to view:', view);
            });
        });
    }
}

// ========================================
// AUTHENTICATION FUNCTIONS
// ========================================
function switchAuthMode(isLogin) {
    if (elements.loginTab) {
        elements.loginTab.classList.toggle('active', isLogin);
    }
    if (elements.signupTab) {
        elements.signupTab.classList.toggle('active', !isLogin);
    }
    if (elements.confirmPasswordGroup) {
        elements.confirmPasswordGroup.classList.toggle('hidden', isLogin);
    }
    if (elements.authButtonText) {
        elements.authButtonText.textContent = isLogin ? 'Login' : 'Sign Up';
    }
}

function handleAuth(e) {
    e.preventDefault();
    
    const email = elements.emailInput.value;
    const password = elements.passwordInput.value;
    const isLogin = elements.authButtonText.textContent === 'Login';
    
    if (!email || !password) {
        showError('Please fill in all fields');
        return;
    }
    
    // Show loading state
    if (elements.authButtonText) elements.authButtonText.classList.add('hidden');
    if (elements.authLoading) elements.authLoading.classList.remove('hidden');
    if (elements.authError) elements.authError.classList.add('hidden');
    
    if (isLogin) {
        // Sign in with email and password
        auth.signInWithEmailAndPassword(email, password)
            .then((userCredential) => {
                // Successfully signed in
                const user = userCredential.user;
                console.log('Successfully signed in:', user.email);
                
                // Hide loading state
                if (elements.authButtonText) elements.authButtonText.classList.remove('hidden');
                if (elements.authLoading) elements.authLoading.classList.add('hidden');
            })
            .catch((error) => {
                console.error('Authentication error:', error);
                showError(error.message);
                
                // Hide loading state
                if (elements.authButtonText) elements.authButtonText.classList.remove('hidden');
                if (elements.authLoading) elements.authLoading.classList.add('hidden');
            });
    } else {
        // Sign up with email and password
        if (password !== elements.confirmPasswordInput.value) {
            showError('Passwords do not match');
            
            // Hide loading state
            if (elements.authButtonText) elements.authButtonText.classList.remove('hidden');
            if (elements.authLoading) elements.authLoading.classList.add('hidden');
            return;
        }
        
        auth.createUserWithEmailAndPassword(email, password)
            .then((userCredential) => {
                // Successfully signed up
                const user = userCredential.user;
                console.log('Successfully signed up:', user.email);
                
                // Hide loading state
                if (elements.authButtonText) elements.authButtonText.classList.remove('hidden');
                if (elements.authLoading) elements.authLoading.classList.add('hidden');
            })
            .catch((error) => {
                console.error('Sign up error:', error);
                showError(error.message);
                
                // Hide loading state
                if (elements.authButtonText) elements.authButtonText.classList.remove('hidden');
                if (elements.authLoading) elements.authLoading.classList.add('hidden');
            });
    }
}

function showError(message) {
    if (elements.authError) {
        elements.authError.textContent = message;
        elements.authError.classList.remove('hidden');
    }
}

function showAuthSection() {
    if (elements.authSection) elements.authSection.classList.remove('hidden');
    if (elements.mainDashboard) elements.mainDashboard.classList.add('hidden');
}

function showMainDashboard() {
    if (elements.authSection) elements.authSection.classList.add('hidden');
    if (elements.mainDashboard) elements.mainDashboard.classList.remove('hidden');
    if (elements.userEmail) elements.userEmail.textContent = currentUser.email;
}

// ========================================
// CHART INITIALIZATION
// ========================================
function initializeCharts() {
    // Content Performance Chart
    const contentCtx = document.getElementById('contentChart').getContext('2d');
    contentChart = new Chart(contentCtx, {
        type: 'bar',
        data: {
            labels: ['Images', 'Videos', 'Carousels', 'Stories', 'Reels'],
            datasets: [{
                label: 'Engagement Rate',
                data: [6.2, 8.4, 7.1, 9.3, 12.5],
                backgroundColor: [
                    'rgba(43, 108, 176, 0.7)',
                    'rgba(255, 99, 132, 0.7)',
                    'rgba(255, 205, 86, 0.7)',
                    'rgba(75, 192, 192, 0.7)',
                    'rgba(153, 102, 255, 0.7)'
                ],
                borderColor: [
                    'rgba(43, 108, 176, 1)',
                    'rgba(255, 99, 132, 1)',
                    'rgba(255, 205, 86, 1)',
                    'rgba(75, 192, 192, 1)',
                    'rgba(153, 102, 255, 1)'
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Engagement Rate (%)'
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
    
    // Analytics Trends Chart
    const analyticsCtx = document.getElementById('analyticsChart').getContext('2d');
    analyticsChart = new Chart(analyticsCtx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [
                {
                    label: 'Instagram',
                    data: [4.2, 4.8, 5.1, 6.2, 7.1, 8.2],
                    borderColor: '#e1306c',
                    backgroundColor: 'rgba(225, 48, 108, 0.1)',
                    tension: 0.3,
                    fill: true
                },
                {
                    label: 'Facebook',
                    data: [3.1, 3.5, 4.0, 4.5, 5.2, 5.7],
                    borderColor: '#1877f2',
                    backgroundColor: 'rgba(24, 119, 242, 0.1)',
                    tension: 0.3,
                    fill: true
                },
                {
                    label: 'Twitter',
                    data: [2.0, 2.4, 2.8, 3.1, 3.3, 3.4],
                    borderColor: '#1da1f2',
                    backgroundColor: 'rgba(29, 161, 242, 0.1)',
                    tension: 0.3,
                    fill: true
                },
                {
                    label: 'LinkedIn',
                    data: [2.5, 2.8, 3.2, 3.6, 3.9, 4.1],
                    borderColor: '#0a66c2',
                    backgroundColor: 'rgba(10, 102, 194, 0.1)',
                    tension: 0.3,
                    fill: true
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Engagement Rate (%)'
                    }
                }
            }
        }
    });
}

// ========================================
// UTILITY FUNCTIONS
// ========================================
function showToast(message, type = 'success') {
    if (elements.toastMessage) elements.toastMessage.textContent = message;
    if (elements.successToast) {
        elements.successToast.classList.remove('hidden');
        elements.successToast.classList.remove('success-toast', 'error-toast');
        elements.successToast.classList.add(type === 'success' ? 'success-toast' : 'error-toast');
        
        setTimeout(() => {
            elements.successToast.classList.add('hidden');
        }, 3000);
    }
}

// Simulate real-time updates
setInterval(() => {
    if (currentUser && contentChart && analyticsChart) {
        // Update metrics with slight variations
        console.log('Refreshing dashboard data...');
    }
}, 30000);