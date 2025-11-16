// Global variables
let currentUser = null;
let users = {};
let feedbacks = {};
let isAdmin = false;

// Initialize with demo data
function initializeData() {
    users = {
        'demo@barangay.com': {
            name: 'Juan Dela Cruz',
            email: 'demo@barangay.com',
            password: 'demo123',
            address: 'Purok 1, Barangay San Jose',
            role: 'user'
        },
        'admin@barangay.com': {
            name: 'Admin User',
            email: 'admin@barangay.com',
            password: 'admin123',
            address: 'Barangay Office',
            role: 'admin'
        }
    };
    
    feedbacks = {
        'demo@barangay.com': [
            {
                id: 1,
                category: 'Infrastructure',
                subject: 'Street Light Repair Needed',
                message: 'The street light on Main Street has been broken for 2 weeks. It\'s causing safety concerns for residents walking at night.',
                date: 'November 1, 2025',
                status: 'reviewed'
            },
            {
                id: 2,
                category: 'Sanitation',
                subject: 'Garbage Collection Schedule',
                message: 'Please update the garbage collection schedule for our area. The current schedule is not being followed consistently.',
                date: 'October 28, 2025',
                status: 'resolved'
            },
            {
                id: 3,
                category: 'Community Programs',
                subject: 'Basketball Court Maintenance',
                message: 'The basketball court needs repair. The surface has multiple cracks and is dangerous for players.',
                date: 'October 25, 2025',
                status: 'pending'
            }
        ]
    };
}

// Show/Hide Sections
function showAllSections() {
    const sections = document.querySelectorAll('main > section');
    sections.forEach(section => {
        section.style.display = 'block';
    });
}

function hideAllSections() {
    const sections = document.querySelectorAll('main > section');
    sections.forEach(section => {
        section.style.display = 'none';
    });
}

function showLoginSection() {
    hideAllSections();
    const sections = document.querySelectorAll('main > section');
    if (sections[0]) sections[0].style.display = 'block'; // Login section
}

function showRegisterSection() {
    hideAllSections();
    const sections = document.querySelectorAll('main > section');
    if (sections[1]) sections[1].style.display = 'block'; // Register section
}

function showDashboardSections() {
    hideAllSections();
    const sections = document.querySelectorAll('main > section');
    
    if (isAdmin) {
        // Show admin dashboard
        if (sections[5]) sections[5].style.display = 'block';
        loadAdminDashboard();
    } else {
        // Show user dashboard
        if (sections[2]) sections[2].style.display = 'block'; // Welcome section
        if (sections[3]) sections[3].style.display = 'block'; // Submit feedback section
        if (sections[4]) sections[4].style.display = 'block'; // Previous feedback section
        loadUserInfo();
        loadFeedbacks();
    }
}

// Alert Function
function showAlert(containerId, message, type) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    container.innerHTML = `<div class="alert alert-${type}">${message}</div>`;
    
    setTimeout(() => {
        container.innerHTML = '';
    }, 3000);
}

// Load User Info
function loadUserInfo() {
    const sections = document.querySelectorAll('main > section');
    if (sections[2] && currentUser) {
        sections[2].querySelector('h2').textContent = `Welcome, ${currentUser.name}!`;
        sections[2].querySelector('p').textContent = `Resident of ${currentUser.address}`;
    }
}

// Load Feedbacks
function loadFeedbacks() {
    const sections = document.querySelectorAll('main > section');
    if (!sections[4]) return;
    
    const userFeedbacks = feedbacks[currentUser.email] || [];
    
    // Find the container after h2
    const h2 = sections[4].querySelector('h2');
    
    // Remove all existing articles
    const existingArticles = sections[4].querySelectorAll('article');
    existingArticles.forEach(article => article.remove());
    
    if (userFeedbacks.length === 0) {
        const p = document.createElement('p');
        p.style.textAlign = 'center';
        p.style.color = '#999';
        p.textContent = 'No feedback submitted yet.';
        sections[4].appendChild(p);
        return;
    }
    
    // Add new articles
    userFeedbacks.forEach(fb => {
        const article = document.createElement('article');
        article.innerHTML = `
            <h3>${fb.subject}</h3>
            <p><strong>Category:</strong> ${fb.category}</p>
            <p>${fb.message}</p>
            <p><strong>Submitted:</strong> ${fb.date}</p>
            <p><strong>Status:</strong> ${fb.status.toUpperCase()}</p>
        `;
        sections[4].appendChild(article);
    });
}

// Logout
function logout() {
    currentUser = null;
    isAdmin = false;
    showLoginSection();
    
    // Reset login form
    const loginForm = document.querySelector('main > section:first-child form');
    if (loginForm) loginForm.reset();
}

// Admin Dashboard Functions
function loadAdminDashboard() {
    const adminNameEl = document.getElementById('adminName');
    if (adminNameEl && currentUser) {
        adminNameEl.textContent = currentUser.name;
    }
    
    updateAdminStats();
    loadAllFeedbacks();
}

function updateAdminStats() {
    let totalCount = 0;
    let pendingCount = 0;
    let reviewedCount = 0;
    let resolvedCount = 0;
    
    Object.values(feedbacks).forEach(userFeedbacks => {
        userFeedbacks.forEach(fb => {
            totalCount++;
            if (fb.status === 'pending') pendingCount++;
            if (fb.status === 'reviewed') reviewedCount++;
            if (fb.status === 'resolved') resolvedCount++;
        });
    });
    
    document.getElementById('totalFeedbacks').textContent = totalCount;
    document.getElementById('pendingFeedbacks').textContent = pendingCount;
    document.getElementById('reviewedFeedbacks').textContent = reviewedCount;
    document.getElementById('resolvedFeedbacks').textContent = resolvedCount;
}

function loadAllFeedbacks(filterCategory = '', filterStatus = '') {
    const container = document.getElementById('allFeedbacksList');
    if (!container) return;
    
    let allFeedbacksArray = [];
    
    // Collect all feedbacks from all users
    Object.entries(feedbacks).forEach(([userEmail, userFeedbacks]) => {
        const user = users[userEmail];
        userFeedbacks.forEach(fb => {
            allFeedbacksArray.push({
                ...fb,
                userEmail,
                userName: user ? user.name : 'Unknown User',
                userAddress: user ? user.address : 'Unknown Address'
            });
        });
    });
    
    // Apply filters
    if (filterCategory) {
        allFeedbacksArray = allFeedbacksArray.filter(fb => fb.category === filterCategory);
    }
    if (filterStatus) {
        allFeedbacksArray = allFeedbacksArray.filter(fb => fb.status === filterStatus);
    }
    
    // Sort by date (newest first)
    allFeedbacksArray.sort((a, b) => b.id - a.id);
    
    if (allFeedbacksArray.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #999;">No feedback found.</p>';
        return;
    }
    
    container.innerHTML = allFeedbacksArray.map(fb => `
        <article>
            <h3>${fb.subject}</h3>
            <p><strong>Category:</strong> ${fb.category}</p>
            <p>${fb.message}</p>
            <div class="feedback-user-info">
                <strong>Submitted by:</strong> ${fb.userName} (${fb.userEmail})<br>
                <strong>Address:</strong> ${fb.userAddress}
            </div>
            <p><strong>Submitted:</strong> ${fb.date}</p>
            <p><strong>Status:</strong> ${fb.status.toUpperCase()}</p>
            <div class="status-actions">
                <button class="status-btn btn-pending" onclick="updateFeedbackStatus('${fb.userEmail}', ${fb.id}, 'pending')">Mark Pending</button>
                <button class="status-btn btn-review" onclick="updateFeedbackStatus('${fb.userEmail}', ${fb.id}, 'reviewed')">Mark Reviewed</button>
                <button class="status-btn btn-resolve" onclick="updateFeedbackStatus('${fb.userEmail}', ${fb.id}, 'resolved')">Mark Resolved</button>
            </div>
        </article>
    `).join('');
}

function updateFeedbackStatus(userEmail, feedbackId, newStatus) {
    if (!feedbacks[userEmail]) return;
    
    const feedback = feedbacks[userEmail].find(fb => fb.id === feedbackId);
    if (feedback) {
        feedback.status = newStatus;
        updateAdminStats();
        
        // Re-apply current filters
        const filterCategory = document.getElementById('filterCategory').value;
        const filterStatus = document.getElementById('filterStatus').value;
        loadAllFeedbacks(filterCategory, filterStatus);
        
        showAlert('adminAlert', `Feedback status updated to ${newStatus.toUpperCase()}`, 'success');
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    initializeData();
    
    // Get all sections
    const sections = document.querySelectorAll('main > section');
    
    // Add alert containers
    if (sections[0]) {
        const loginAlert = document.createElement('div');
        loginAlert.id = 'loginAlert';
        sections[0].insertBefore(loginAlert, sections[0].querySelector('form'));
    }
    
    if (sections[1]) {
        const registerAlert = document.createElement('div');
        registerAlert.id = 'registerAlert';
        sections[1].insertBefore(registerAlert, sections[1].querySelector('form'));
    }
    
    if (sections[3]) {
        const feedbackAlert = document.createElement('div');
        feedbackAlert.id = 'feedbackAlert';
        sections[3].insertBefore(feedbackAlert, sections[3].querySelector('form'));
    }
    
    if (sections[5]) {
        const adminAlert = document.createElement('div');
        adminAlert.id = 'adminAlert';
        sections[5].insertBefore(adminAlert, sections[5].querySelector('.admin-header'));
    }
    
    // Setup Login Form
    if (sections[0]) {
        const loginForm = sections[0].querySelector('form');
        if (loginForm) {
            loginForm.addEventListener('submit', function(e) {
                e.preventDefault();
                const email = this.querySelector('input[type="email"]').value;
                const password = this.querySelector('input[type="password"]').value;
                
                if (users[email] && users[email].password === password) {
                    currentUser = users[email];
                    isAdmin = users[email].role === 'admin';
                    showDashboardSections();
                } else {
                    showAlert('loginAlert', 'Invalid email or password!', 'error');
                }
            });
        }
        
        // Login to Register link
        const loginLink = sections[0].querySelector('p a');
        if (loginLink) {
            loginLink.addEventListener('click', function(e) {
                e.preventDefault();
                showRegisterSection();
            });
        }
    }
    
    // Setup Register Form
    if (sections[1]) {
        const registerForm = sections[1].querySelector('form');
        if (registerForm) {
            registerForm.addEventListener('submit', function(e) {
                e.preventDefault();
                const inputs = this.querySelectorAll('input');
                const name = inputs[0].value;
                const email = inputs[1].value;
                const address = inputs[2].value;
                const password = inputs[3].value;
                
                if (users[email]) {
                    showAlert('registerAlert', 'Email already registered!', 'error');
                    return;
                }
                
                users[email] = { name, email, address, password };
                feedbacks[email] = [];
                
                showAlert('registerAlert', 'Registration successful! Please login.', 'success');
                
                setTimeout(() => {
                    showLoginSection();
                    this.reset();
                }, 1500);
            });
        }
        
        // Register to Login link
        const registerLink = sections[1].querySelector('p a');
        if (registerLink) {
            registerLink.addEventListener('click', function(e) {
                e.preventDefault();
                showLoginSection();
            });
        }
    }
    
    // Setup Logout Link
    if (sections[2]) {
        const logoutLink = sections[2].querySelector('a');
        if (logoutLink) {
            logoutLink.addEventListener('click', function(e) {
                e.preventDefault();
                logout();
            });
        }
    }
    
    // Setup Feedback Form
    if (sections[3]) {
        const feedbackForm = sections[3].querySelector('form');
        if (feedbackForm) {
            feedbackForm.addEventListener('submit', function(e) {
                e.preventDefault();
                const category = this.querySelector('select').value;
                const subject = this.querySelector('input[type="text"]').value;
                const message = this.querySelector('textarea').value;
                
                const newFeedback = {
                    id: Date.now(),
                    category: category.charAt(0).toUpperCase() + category.slice(1),
                    subject,
                    message,
                    date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
                    status: 'pending'
                };
                
                if (!feedbacks[currentUser.email]) {
                    feedbacks[currentUser.email] = [];
                }
                
                feedbacks[currentUser.email].unshift(newFeedback);
                
                showAlert('feedbackAlert', 'Feedback submitted successfully!', 'success');
                this.reset();
                loadFeedbacks();
            });
        }
    }
    
    // Setup Admin Dashboard
    if (sections[5]) {
        // Admin logout button
        const adminLogoutBtn = document.getElementById('adminLogout');
        if (adminLogoutBtn) {
            adminLogoutBtn.addEventListener('click', function(e) {
                e.preventDefault();
                logout();
            });
        }
        
        // Filter dropdowns
        const filterCategory = document.getElementById('filterCategory');
        const filterStatus = document.getElementById('filterStatus');
        
        if (filterCategory) {
            filterCategory.addEventListener('change', function() {
                loadAllFeedbacks(this.value, filterStatus.value);
            });
        }
        
        if (filterStatus) {
            filterStatus.addEventListener('change', function() {
                loadAllFeedbacks(filterCategory.value, this.value);
            });
        }
    }
    
    // Show login screen by default
    showLoginSection();
});