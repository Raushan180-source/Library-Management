let currentUser = JSON.parse(localStorage.getItem('user'));

if (!currentUser) {
    window.location.href = 'index.html';
}

function showSection(section) {
    document.querySelectorAll('.content-section').forEach(s => s.classList.add('hidden'));
    document.getElementById(section).classList.remove('hidden');
    
    if (section === 'books') loadBooks();
    if (section === 'myBooks') loadMyBooks();
    if (section === 'profile') loadProfile();
}

async function loadBooks() {
    try {
        const response = await fetch('http://localhost:3000/api/books', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'get_books' })
        });
        
        const result = await response.json();
        if (result.success) {
            displayBooks(result.books);
        }
    } catch (error) {
        console.error('Error loading books:', error);
    }
}

function displayBooks(books) {
    const container = document.getElementById('booksList');
    container.innerHTML = books.map(book => `
        <div class="book-card">
            <h3>${book.title}</h3>
            <p><strong>Author:</strong> ${book.author}</p>
            <p><strong>Category:</strong> ${book.category}</p>
            <p><strong>Available:</strong> ${book.available}/${book.quantity}</p>
            <button onclick="issueBook(${book.id})" ${book.available === 0 ? 'disabled' : ''}>
                ${book.available === 0 ? 'Not Available' : 'Issue Book'}
            </button>
        </div>
    `).join('');
}

async function issueBook(bookId) {
    try {
        const response = await fetch('http://localhost:3000/api/books', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'issue_book', user_id: currentUser.id, book_id: bookId })
        });
        
        const result = await response.json();
        alert(result.message);
        if (result.success) loadBooks();
    } catch (error) {
        alert('Failed to issue book');
    }
}

async function loadMyBooks() {
    try {
        const response = await fetch('http://localhost:3000/api/books', {

            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'get_user_books', user_id: currentUser.id })
        });
        
        const result = await response.json();
        if (result.success) {
            displayMyBooks(result.books);
        }
    } catch (error) {
        console.error('Error loading my books:', error);
    }
}

function displayMyBooks(books) {
    const container = document.getElementById('myBooksList');
    if (books.length === 0) {
        container.innerHTML = '<p>No books issued</p>';
        return;
    }
    
    container.innerHTML = books.map(book => `
        <div class="book-card">
            <h3>${book.title}</h3>
            <p><strong>Author:</strong> ${book.author}</p>
            <p><strong>Issue Date:</strong> ${book.issue_date}</p>
            <button onclick="returnBook(${book.id})">Return Book</button>
        </div>
    `).join('');
}

async function returnBook(issueId) {
    try {
        const response = await fetch('http://localhost:3000/api/books', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'return_book', issue_id: issueId })
        });
        
        const result = await response.json();
        alert(result.message);
        if (result.success) loadMyBooks();
    } catch (error) {
        alert('Failed to return book');
    }
}

function loadProfile() {
    document.getElementById('profileName').value = currentUser.name;
    document.getElementById('profileMobile').value = currentUser.mobile;
    document.getElementById('profileAddress').value = currentUser.address;
}

document.getElementById('profileForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const name = document.getElementById('profileName').value;
    const mobile = document.getElementById('profileMobile').value;
    const address = document.getElementById('profileAddress').value;
    
    try {
        const response = await fetch('http://localhost:3000/api/profile', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                action: 'update_profile', 
                user_id: currentUser.id, 
                name, mobile, address 
            })
        });
        
        const result = await response.json();
        alert(result.message);
        if (result.success) {
            currentUser.name = name;
            currentUser.mobile = mobile;
            currentUser.address = address;
            localStorage.setItem('user', JSON.stringify(currentUser));
        }
    } catch (error) {
        alert('Failed to update profile');
    }
});

async function deleteProfile() {
    if (confirm('Are you sure you want to delete your profile? This action cannot be undone.')) {
        try {
            const response = await fetch('http://localhost:3000/api/profile', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'delete_profile', user_id: currentUser.id })
            });
            
            const result = await response.json();
            alert(result.message);
            if (result.success) {
                logout();
            }
        } catch (error) {
            alert('Failed to delete profile');
        }
    }
}

function logout() {
    localStorage.removeItem('user');
    window.location.href = 'index.html';
}

// Load books by default
loadBooks();