async function handleSignup(e) {
    e.preventDefault();
    const messageEl = document.getElementById('signupMessage');
    const btn = document.getElementById('signupBtn');

    messageEl.style.display = 'none';
    messageEl.className = 'message';

    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const address = document.getElementById('address').value.trim();
    const password = document.getElementById('password').value;

    if (!name || !email || !phone || !password) {
        messageEl.textContent = 'Please fill all required fields.';
        messageEl.classList.add('error');
        messageEl.style.display = 'block';
        return;
    }

    btn.disabled = true;
    btn.textContent = 'Creating your account...';

    try {
        const res = await fetch('/api/auth/signup', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ name, email, phone, address, password })
        });

        const data = await res.json();

        if (!res.ok || data.status !== 'success') {
            throw new Error(data.message || 'Signup failed');
        }

        messageEl.textContent = 'Account created successfully. Redirecting...';
        messageEl.classList.add('success');
        messageEl.style.display = 'block';

        setTimeout(() => {
            window.location.href = '/index.html'; // later home/dashboard
        }, 1000);
    } catch (err) {
        console.error(err);
        messageEl.textContent = err.message || 'Something went wrong. Please try again.';
        messageEl.classList.add('error');
        messageEl.style.display = 'block';
    } finally {
        btn.disabled = false;
        btn.textContent = 'Sign up & continue';
    }
}

async function handleLogin(e) {
    e.preventDefault();
    const messageEl = document.getElementById('loginMessage');
    const btn = document.getElementById('loginBtn');

    messageEl.style.display = 'none';
    messageEl.className = 'message';

    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    if (!email || !password) {
        messageEl.textContent = 'Please enter your email and password.';
        messageEl.classList.add('error');
        messageEl.style.display = 'block';
        return;
    }

    btn.disabled = true;
    btn.textContent = 'Logging you in...';

    try {
        const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ email, password })
        });

        const data = await res.json();

        if (!res.ok || data.status !== 'success') {
            throw new Error(data.message || 'Login failed');
        }

        messageEl.textContent = 'Logged in successfully. Redirecting...';
        messageEl.classList.add('success');
        messageEl.style.display = 'block';

        setTimeout(() => {
            window.location.href = '/index.html'; // later dashboard
        }, 800);
    } catch (err) {
        console.error(err);
        messageEl.textContent = err.message || 'Something went wrong. Please try again.';
        messageEl.classList.add('error');
        messageEl.style.display = 'block';
    } finally {
        btn.disabled = false;
        btn.textContent = 'Log in';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const signupForm = document.getElementById('signupForm');
    const loginForm = document.getElementById('loginForm');

    if (signupForm) {
        signupForm.addEventListener('submit', handleSignup);
    }

    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
});