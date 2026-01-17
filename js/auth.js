function showSignup() {
    document.getElementById('loginForm').classList.add('hidden');
    document.getElementById('signupForm').classList.remove('hidden');
}

function showLogin() {
    document.getElementById('signupForm').classList.add('hidden');
    document.getElementById('loginForm').classList.remove('hidden');
}

document.getElementById('login').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const email = e.target.querySelector('input[type="email"]').value;
    const password = e.target.querySelector('input[type="password"]').value;
    
    try {
        const response = await fetch('http://localhost:3000/api/auth', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'login', email, password })
        });
        
        const result = await response.json();
        if (result.success) {
            localStorage.setItem('user', JSON.stringify(result.user));
            if (result.user.role === 'admin') {
                window.location.href = 'admin.html';
            } else {
                window.location.href = 'dashboard.html';
            }
        } else {
            alert(result.message);
        }
    } catch (error) {
        alert('Login failed. Please try again.');
    }
});

document.getElementById('signup').addEventListener('submit', async (e) => {
    e.preventDefault();
    const inputs = e.target.querySelectorAll('input, textarea');
    const name = inputs[0].value;
    const email = inputs[1].value;
    const mobile = inputs[2].value;
    const address = inputs[3].value;
    const password = inputs[4].value;
    
    try {
        const response = await fetch('http://localhost:3000/api/auth', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'signup', name, email, mobile, address, password })
        });
        
        const result = await response.json();
        if (result.success) {
            alert('Registration successful! Please login.');
            showLogin();
        } else {
            alert(result.message);
        }
    } catch (error) {
        alert('Registration failed. Please try again.');
    }
});