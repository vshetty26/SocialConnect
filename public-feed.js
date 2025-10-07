const firebaseConfig = {
    apiKey: "AIzaSyD-1MI0xhWOt28yl1qjHKxgkrrwzW-yZJI",
    authDomain: "social-post-eb014.firebaseapp.com",
    projectId: "social-post-eb014",
    storageBucket: "social-post-eb014.firebasestorage.app",
    messagingSenderId: "638955755333",
    appId: "1:638955755333:web:fec3deb46f853d15d8d02c",
    measurementId: "G-H4FZD9MVHG"
};

firebase.initializeApp(firebaseConfig);
const database = firebase.database();

// DOM Elements
const postsContainer = document.getElementById('posts-container');
const postsLoading = document.getElementById('posts-loading');
const noPosts = document.getElementById('no-posts');
const imageModal = document.getElementById('image-modal');
const modalOverlay = document.getElementById('modal-overlay');
const modalImage = document.getElementById('modal-image');
const modalAuthor = document.getElementById('modal-author');
const modalTime = document.getElementById('modal-time');
const closeModal = document.getElementById('close-modal');
const sortSelect = document.getElementById('sort-select');

// Counter elements
const totalPosts = document.getElementById('total-posts');
const totalUsers = document.getElementById('total-users');
const postsToday = document.getElementById('posts-today');
const allCount = document.getElementById('all-count');
const recentCount = document.getElementById('recent-count');
const imagesCount = document.getElementById('images-count');

// Global Variables
let allPosts = [];
let filteredPosts = [];
let currentFilter = 'all';
let currentSort = 'newest';

// Initialize the public feed
document.addEventListener('DOMContentLoaded', () => {
    console.log('🌟 Public Social Feed initialized - FIXED VERSION');
    loadPublicPosts();
    setupEventListeners();
});

// Setup Event Listeners
function setupEventListeners() {
    // Filter tabs
    document.querySelectorAll('.filter-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentFilter = tab.dataset.filter;
            applyFiltersAndSort();
        });
    });

    // Sort dropdown
    sortSelect.addEventListener('change', (e) => {
        currentSort = e.target.value;
        applyFiltersAndSort();
    });

    // Image modal
    closeModal.addEventListener('click', closeImageModal);
    modalOverlay.addEventListener('click', closeImageModal);

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !imageModal.classList.contains('hidden')) {
            closeImageModal();
        }
    });

    // Auto-refresh every 30 seconds
    setInterval(() => {
        loadPublicPosts();
    }, 30000);
}

// Load Public Posts (ALL posts - both scheduled and published)
function loadPublicPosts() {
    postsLoading.classList.remove('hidden');
    postsContainer.classList.add('hidden');
    noPosts.classList.add('hidden');
    
    // Get ALL posts from database
    database.ref('posts').on('value', (snapshot) => {
        allPosts = [];
        
        if (!snapshot.exists()) {
            showNoPosts();
            updateStats();
            postsLoading.classList.add('hidden');
            return;
        }
        
        snapshot.forEach((childSnapshot) => {
            const postData = childSnapshot.val();
            
            // Make sure we have valid data
            if (postData && (postData.content || postData.imageData)) {
                allPosts.push({
                    id: childSnapshot.key,
                    ...postData
                });
            }
        });
        
        // Sort by default (newest first)
        allPosts.sort((a, b) => {
            const timeA = b.publishedAt || b.createdAt || b.scheduledTime || 0;
            const timeB = a.publishedAt || a.createdAt || a.scheduledTime || 0;
            return timeA - timeB;
        });
        
        updateStats();
        applyFiltersAndSort();
        postsLoading.classList.add('hidden');
        
        console.log(`✅ Loaded ${allPosts.length} posts successfully`);

        // DSA demos (non-invasive): run lightweight analytics and log
        try {
            DSAAnalytics.run(allPosts);
        } catch (e) {
            console.debug('DSAAnalytics skipped:', e?.message || e);
        }
    }, (error) => {
        console.error('❌ Error loading posts:', error);
        showNoPosts();
        postsLoading.classList.add('hidden');
    });
}

// Update Statistics
function updateStats() {
    const uniqueEmails = new Set();
    allPosts.forEach(post => {
        if (post.userEmail) {
            uniqueEmails.add(post.userEmail);
        }
    });
    const uniqueUsers = uniqueEmails.size;
    
    const today = new Date().toDateString();
    const todayPosts = allPosts.filter(post => {
        const postTime = post.publishedAt || post.createdAt || post.scheduledTime;
        if (!postTime) return false;
        const postDate = new Date(postTime).toDateString();
        return postDate === today;
    }).length;
    
    // Animate counter updates
    animateCounter(totalPosts, allPosts.length);
    animateCounter(totalUsers, uniqueUsers);
    animateCounter(postsToday, todayPosts);
    
    updateFilterCounts();
}

// Animate Counter
function animateCounter(element, targetValue) {
    if (!element) return;
    
    const startValue = parseInt(element.textContent) || 0;
    const duration = 1000;
    const startTime = performance.now();
    
    function updateCounter(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        const currentValue = Math.floor(startValue + (targetValue - startValue) * progress);
        element.textContent = currentValue;
        
        if (progress < 1) {
            requestAnimationFrame(updateCounter);
        }
    }
    
    requestAnimationFrame(updateCounter);
}

// Update Filter Counts
function updateFilterCounts() {
    const dayAgo = Date.now() - (24 * 60 * 60 * 1000);
    const recent = allPosts.filter(post => {
        const postTime = post.publishedAt || post.createdAt || post.scheduledTime;
        return postTime && postTime > dayAgo;
    }).length;
    
    const withImages = allPosts.filter(post => post.imageData).length;
    
    if (allCount) allCount.textContent = allPosts.length;
    if (recentCount) recentCount.textContent = recent;
    if (imagesCount) imagesCount.textContent = withImages;
}

// Apply Filters and Sorting
function applyFiltersAndSort() {
    // Filter posts
    switch (currentFilter) {
        case 'recent':
            const dayAgo = Date.now() - (24 * 60 * 60 * 1000);
            filteredPosts = allPosts.filter(post => {
                const postTime = post.publishedAt || post.createdAt || post.scheduledTime;
                return postTime && postTime > dayAgo;
            });
            break;
        case 'images':
            filteredPosts = allPosts.filter(post => post.imageData);
            break;
        default:
            filteredPosts = [...allPosts];
    }
    
    // Sort posts
    switch (currentSort) {
        case 'oldest':
            filteredPosts.sort((a, b) => {
                const timeA = a.publishedAt || a.createdAt || a.scheduledTime || 0;
                const timeB = b.publishedAt || b.createdAt || b.scheduledTime || 0;
                return timeA - timeB;
            });
            break;
        default: // newest
            filteredPosts.sort((a, b) => {
                const timeA = b.publishedAt || b.createdAt || b.scheduledTime || 0;
                const timeB = a.publishedAt || a.createdAt || a.scheduledTime || 0;
                return timeA - timeB;
            });
    }
    
    // Clear container and display posts
    postsContainer.innerHTML = '';
    
    if (filteredPosts.length === 0) {
        showNoPosts();
    } else {
        postsContainer.classList.remove('hidden');
        noPosts.classList.add('hidden');
        
        filteredPosts.forEach(post => {
            renderPost(post);
        });
    }
}

// Render Individual Post (COMPLETELY FIXED)
function renderPost(post) {
    if (!post) return;
    
    const postElement = document.createElement('div');
    postElement.className = 'post-card fade-in';
    
    // FIXED: Safe username extraction with fallbacks
    let userName = 'Anonymous User';
    let userAvatar = 'A';
    
    try {
        if (post.userName && typeof post.userName === 'string' && post.userName.trim()) {
            userName = post.userName.trim();
        } else if (post.userEmail && typeof post.userEmail === 'string' && post.userEmail.includes('@')) {
            userName = post.userEmail.split('@');
        }
        
        // Safe avatar generation
        if (userName && typeof userName === 'string' && userName.length > 0) {
            userAvatar = userName.charAt(0).toUpperCase();
        }
    } catch (error) {
        console.warn('Error processing username:', error);
        userName = 'User';
        userAvatar = 'U';
    }
    
    // Safe time formatting
    let publishTime = 'Recently';
    let publishDate = 'Unknown time';
    
    try {
        const postTime = post.publishedAt || post.createdAt || post.scheduledTime;
        if (postTime && typeof postTime === 'number') {
            publishTime = getTimeAgo(postTime);
            publishDate = new Date(postTime).toLocaleString();
        }
    } catch (error) {
        console.warn('Error processing time:', error);
    }
    
    // Safe content processing
    const content = post.content ? escapeHtml(post.content) : 'No content';
    
    // Determine post status
    let statusBadge = '';
    let statusClass = '';
    
    if (post.status === 'published') {
        statusBadge = '<span class="post-status published">✅ Published</span>';
        statusClass = 'published-post';
    } else if (post.status === 'scheduled') {
        statusBadge = '<span class="post-status scheduled"> Scheduled</span>';
        statusClass = 'scheduled-post';
    } else {
        statusBadge = '<span class="post-status draft"> Post</span>';
        statusClass = 'draft-post';
    }
    
    // Create post HTML safely
    postElement.innerHTML = `
        <div class="post-header">
            <div class="post-avatar-section">
                <div class="post-avatar ${statusClass}">${userAvatar}</div>
                <div class="post-user-info">
                    <h3 class="post-username">${userName}</h3>
                    <p class="post-timestamp" title="${publishDate}"> ${publishTime}</p>
                </div>
            </div>
            <div class="post-actions">
                ${statusBadge}
            </div>
        </div>
        
        <div class="post-content">
            ${content}
        </div>
        
        ${post.imageData ? `
            <div class="post-image-container">
                <img src="${post.imageData}" 
                     alt="Post image" 
                     class="post-image" 
                     onclick="openImageModal('${post.imageData}', '${userName}', '${publishTime}')">
            </div>
        ` : ''}
        
        <div class="post-footer">
            <div class="post-engagement">
                <span class="engagement-item">💬 Comments</span>
                <span class="engagement-item">❤️ Like</span>
                <span class="engagement-item">🔗 Share</span>
            </div>
        </div>
    `;
    
    postsContainer.appendChild(postElement);
    
    // Add entrance animation
    setTimeout(() => {
        postElement.classList.add('visible');
    }, 100);

    // No destructive actions in public feed
}

// Show No Posts State
function showNoPosts() {
    if (postsContainer) postsContainer.classList.add('hidden');
    if (noPosts) noPosts.classList.remove('hidden');
}

// Image Modal Functions
function openImageModal(imageData, userName, time) {
    if (!imageData) return;
    
    try {
        modalImage.src = imageData;
        modalAuthor.textContent = userName || 'User';
        modalTime.textContent = time || 'Recently';
        imageModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    } catch (error) {
        console.error('Error opening image modal:', error);
    }
}

function closeImageModal() {
    try {
        imageModal.classList.add('hidden');
        document.body.style.overflow = 'auto';
    } catch (error) {
        console.error('Error closing image modal:', error);
    }
}

// Utility Functions
function getTimeAgo(timestamp) {
    try {
        if (!timestamp || typeof timestamp !== 'number') return 'Recently';
        
        const now = Date.now();
        const diff = now - timestamp;
        
        if (diff < 0) return 'Scheduled for future';
        
        const seconds = Math.floor(diff / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);
        const weeks = Math.floor(days / 7);
        const months = Math.floor(days / 30);
        
        if (months > 0) {
            return `${months} month${months > 1 ? 's' : ''} ago`;
        } else if (weeks > 0) {
            return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
        } else if (days > 0) {
            return `${days} day${days > 1 ? 's' : ''} ago`;
        } else if (hours > 0) {
            return `${hours} hour${hours > 1 ? 's' : ''} ago`;
        } else if (minutes > 0) {
            return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
        } else {
            return 'Just now';
        }
    } catch (error) {
        console.warn('Error in getTimeAgo:', error);
        return 'Recently';
    }
}

function escapeHtml(text) {
    try {
        if (!text || typeof text !== 'string') return '';
        
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    } catch (error) {
        console.warn('Error escaping HTML:', error);
        return String(text || '');
    }
}

// Error handling for the entire application
window.addEventListener('error', (event) => {
    console.error('Global error caught:', event.error);
    // Don't let errors break the application
    event.preventDefault();
});

// Handle Firebase connection issues
database.ref('.info/connected').on('value', (snapshot) => {
    if (snapshot.val() === true) {
        console.log('✅ Connected to Firebase');
    } else {
        console.log('❌ Disconnected from Firebase');
    }
});

// ========================================
// DSA MODULE (Heap / Sliding Window / Graph)
// Non-invasive; does not affect UI or behavior
// ========================================
const DSAAnalytics = (() => {
    // -------- MinHeap (for Top-K by timestamp) --------
    class MinHeap {
        constructor(compare) {
            this.data = [];
            this.compare = compare || ((a, b) => a - b);
        }
        size() { return this.data.length; }
        peek() { return this.data[0]; }
        push(value) { this.data.push(value); this.#siftUp(this.size() - 1); }
        pop() {
            if (this.size() === 0) return undefined;
            const top = this.data[0];
            const last = this.data.pop();
            if (this.size() > 0) { this.data[0] = last; this.#siftDown(0); }
            return top;
        }
        #parent(i){ return ((i - 1) >> 1); }
        #left(i){ return (i << 1) + 1; }
        #right(i){ return (i << 1) + 2; }
        #siftUp(i){
            while (i > 0){
                const p = this.#parent(i);
                if (this.compare(this.data[i], this.data[p]) < 0){
                    [this.data[i], this.data[p]] = [this.data[p], this.data[i]];
                    i = p;
                } else { break; }
            }
        }
        #siftDown(i){
            const n = this.size();
            while (true){
                let smallest = i;
                const l = this.#left(i), r = this.#right(i);
                if (l < n && this.compare(this.data[l], this.data[smallest]) < 0) smallest = l;
                if (r < n && this.compare(this.data[r], this.data[smallest]) < 0) smallest = r;
                if (smallest !== i){
                    [this.data[i], this.data[smallest]] = [this.data[smallest], this.data[i]];
                    i = smallest;
                } else { break; }
            }
        }
    }

    function topKRecentPosts(posts, k = 3){
        const heap = new MinHeap((a, b) => a.time - b.time); // keep smallest on top
        posts.forEach(p => {
            const t = p.publishedAt || p.createdAt || p.scheduledTime || 0;
            const item = { id: p.id, time: t, ref: p };
            if (heap.size() < k){
                heap.push(item);
            } else if (t > heap.peek().time){
                heap.pop(); heap.push(item);
            }
        });
        const res = [];
        while (heap.size()) res.push(heap.pop());
        return res.sort((a,b) => b.time - a.time).map(x => x.ref);
    }

    // -------- Sliding Window / Two-Pointer --------
    function recentActivityCounts(posts, windowMs = 60 * 60 * 1000, bucketMs = 5 * 60 * 1000){
        const times = posts
          .map(p => p.publishedAt || p.createdAt || p.scheduledTime || 0)
          .filter(t => typeof t === 'number')
          .sort((a,b) => a - b);
        const now = Date.now();
        const start = now - windowMs;
        let left = 0; // two-pointer
        const buckets = [];
        for (let t = start; t <= now; t += bucketMs){
            while (left < times.length && times[left] < t) left++;
            let right = left;
            while (right < times.length && times[right] < t + bucketMs) right++;
            buckets.push({ from: t, to: t + bucketMs, count: right - left });
        }
        return buckets; // array of counts per bucket
    }

    // -------- Graph + BFS/DFS (referral network demo) --------
    class Graph {
        constructor(){ this.adj = new Map(); }
        addNode(u){ if(!this.adj.has(u)) this.adj.set(u, new Set()); }
        addEdge(u,v){ this.addNode(u); this.addNode(v); this.adj.get(u).add(v); this.adj.get(v).add(u); }
        bfs(start){
            const q = [start]; const visited = new Set([start]); const order = [];
            while(q.length){
                const u = q.shift(); order.push(u);
                (this.adj.get(u) || []).forEach(v => { if(!visited.has(v)){ visited.add(v); q.push(v); } });
            }
            return order;
        }
        dfs(start){
            const order = []; const visited = new Set();
            const go = (u) => { visited.add(u); order.push(u); (this.adj.get(u) || []).forEach(v => { if(!visited.has(v)) go(v); }); };
            go(start); return order;
        }
    }

    function buildReferralGraphFromDomains(posts){
        // Connect users that share the same email domain (proxy for referrals/community)
        const byDomain = new Map();
        posts.forEach(p => {
            const email = p.userEmail || '';
            const domain = typeof email === 'string' && email.includes('@') ? email.split('@')[1] : 'unknown';
            if (!byDomain.has(domain)) byDomain.set(domain, new Set());
            const user = email || p.id;
            byDomain.get(domain).add(user);
        });
        const g = new Graph();
        byDomain.forEach(set => {
            const users = Array.from(set);
            for (let i = 0; i < users.length; i++){
                for (let j = i + 1; j < users.length; j++){
                    g.addEdge(users[i], users[j]);
                }
            }
        });
        return g;
    }

    function run(posts){
        if (!Array.isArray(posts)) return;
        // Heap top-K
        const topK = topKRecentPosts(posts, 3).map(p => ({ id: p.id, t: p.publishedAt || p.createdAt || p.scheduledTime }));
        // Sliding window counts
        const buckets = recentActivityCounts(posts, 60 * 60 * 1000, 10 * 60 * 1000); // last 60m, 10m buckets
        // Graph BFS/DFS
        const graph = buildReferralGraphFromDomains(posts);
        const anyNode = graph.adj.keys().next().value;
        const bfsOrder = anyNode ? graph.bfs(anyNode).slice(0, 10) : [];
        const dfsOrder = anyNode ? graph.dfs(anyNode).slice(0, 10) : [];

        console.log('[DSA] Top-K recent posts (heap):', topK);
        console.log('[DSA] Recent activity buckets (sliding window):', buckets);
        console.log('[DSA] Referral graph BFS/DFS samples:', { bfs: bfsOrder, dfs: dfsOrder, nodes: graph.adj.size });

        // Expose for debugging
        window.DSAAnalytics = { topKRecentPosts, recentActivityCounts, Graph, buildReferralGraphFromDomains };
    }

    return { run, topKRecentPosts, recentActivityCounts, Graph, buildReferralGraphFromDomains };
})();