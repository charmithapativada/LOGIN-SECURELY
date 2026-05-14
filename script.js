// --- UTILS ---
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast show ${type}`;
    setTimeout(() => {
        toast.className = 'toast';
    }, 3000);
}

const BASE_URL = 'http://localhost:5000';

async function api(url, method = 'GET', body = null) {
    const options = {
        method,
        headers: { 'Content-Type': 'application/json' }
    };
    if (body) options.body = JSON.stringify(body);
    
    try {
        const response = await fetch(`${BASE_URL}${url}`, options);
        
        // Handle empty or non-JSON responses
        const contentType = response.headers.get("content-type");
        let data = {};
        if (contentType && contentType.includes("application/json")) {
            data = await response.json();
        } else {
            // If not JSON, get text for debugging or error message
            const text = await response.text();
            if (!response.ok) throw new Error(text || `HTTP Error ${response.status}`);
        }

        if (!response.ok) throw new Error(data.message || 'Something went wrong');
        return data;
    } catch (error) {
        if (error.name === 'SyntaxError') {
            showToast('Server returned an invalid response.', 'error');
        } else {
            showToast(error.message, 'error');
        }
        throw error;
    }
}

// --- AUTH LOGIC ---

// Toggle sections
if (document.getElementById('to-register')) {
    document.getElementById('to-register').addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('login-section').classList.add('hidden');
        document.getElementById('register-section').classList.remove('hidden');
    });
}

if (document.getElementById('to-login')) {
    document.getElementById('to-login').addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('register-section').classList.add('hidden');
        document.getElementById('login-section').classList.remove('hidden');
    });
}

// Register
const registerForm = document.getElementById('register-form');
if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('reg-username').value;
        const email = document.getElementById('reg-email').value;
        const password = document.getElementById('reg-password').value;

        try {
            await api('/api/register', 'POST', { username, email, password });
            showToast('Account created! Please sign in.');
            document.getElementById('to-login').click();
        } catch (err) {}
    });
}

// Login
const loginForm = document.getElementById('login-form');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;

        try {
            const data = await api('/api/login', 'POST', { email, password });
            if (data.requires2FA) {
                document.getElementById('2fa-modal').style.display = 'flex';
            } else {
                showToast('Logged in successfully!');
                setTimeout(() => window.location.href = '/dashboard', 1000);
            }
        } catch (err) {}
    });
}

// Verify 2FA (Login flow)
const verify2faBtn = document.getElementById('verify-2fa-btn');
if (verify2faBtn) {
    verify2faBtn.addEventListener('click', async () => {
        const token = document.getElementById('2fa-token').value;
        try {
            await api('/api/2fa/verify', 'POST', { token });
            showToast('2FA Verified!');
            setTimeout(() => window.location.href = '/dashboard', 1000);
        } catch (err) {}
    });
}

if (document.getElementById('cancel-2fa')) {
    document.getElementById('cancel-2fa').addEventListener('click', () => {
        document.getElementById('2fa-modal').style.display = 'none';
    });
}

// --- DASHBOARD LOGIC ---

async function getMe() {
    try {
        return await api('/api/me');
    } catch (err) {
        return null;
    }
}

// Setup 2FA (In Dashboard)
const start2faBtn = document.getElementById('start-2fa-btn');
if (start2faBtn) {
    start2faBtn.addEventListener('click', async () => {
        try {
            const data = await api('/api/2fa/setup', 'POST');
            document.getElementById('qr-image').src = data.qrCode;
            document.getElementById('setup-modal').style.display = 'flex';
        } catch (err) {}
    });
}

const confirm2faBtn = document.getElementById('confirm-2fa-btn');
if (confirm2faBtn) {
    confirm2faBtn.addEventListener('click', async () => {
        const token = document.getElementById('setup-token').value;
        try {
            await api('/api/2fa/verify', 'POST', { token });
            showToast('2FA Enabled successfully!');
            setTimeout(() => window.location.reload(), 1500);
        } catch (err) {}
    });
}

if (document.getElementById('close-setup')) {
    document.getElementById('close-setup').addEventListener('click', () => {
        document.getElementById('setup-modal').style.display = 'none';
    });
}

// Logout
const logoutBtn = document.getElementById('logout-btn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
        try {
            await api('/api/logout', 'POST');
            window.location.href = '/';
        } catch (err) {}
    });
}