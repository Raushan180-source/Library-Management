let currentUser = JSON.parse(localStorage.getItem('user'));

if (!currentUser || currentUser.role !== 'admin') {
    window.location.href = 'index.html';
}

function showSection(section) {
    document.querySelectorAll('.content-section').forEach(s => s.classList.add('hidden'));
    document.getElementById(section).classList.remove('hidden');
    
    if (section === 'manageBooks') loadAllBooks();
    if (section === 'manageUsers') loadUsers();
}

async function loadAllBooks() {
    try {
        const response = await fetch('http://localhost:3000/api/admin', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'get_all_books' })
        });
        
        const result = await response.json();
        if (result.success) {
            displayAdminBooks(result.books);
        }
    } catch (error) {
        console.error('Error loading books:', error);
    }
}

function displayAdminBooks(books) {
    const container = document.getElementById('adminBooksList');
    container.innerHTML = books.map(book => `
        <div class="book-card">
            <h3>${book.title}</h3>
            <p><strong>Author:</strong> ${book.author}</p>
            <p><strong>ISBN:</strong> ${book.isbn}</p>
            <p><strong>Category:</strong> ${book.category}</p>
            <p><strong>Available:</strong> ${book.available}/${book.quantity}</p>
            <button onclick="editBook(${book.id})" style="background: #ffc107; margin-right: 10px;">Edit</button>
            <button onclick="deleteBook(${book.id})" style="background: #dc3545;">Delete</button>
        </div>
    `).join('');
}

async function deleteBook(bookId) {
    if (confirm('Are you sure you want to delete this book?')) {
        try {
            const response = await fetch('http://localhost:3000/api/admin', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'delete_book', book_id: bookId })
            });
            
            const result = await response.json();
            alert(result.message);
            if (result.success) loadAllBooks();
        } catch (error) {
            alert('Failed to delete book');
        }
    }
}

document.getElementById('addBookForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const inputs = e.target.querySelectorAll('input');
    const title = inputs[0].value;
    const author = inputs[1].value;
    const isbn = inputs[2].value;
    const category = inputs[3].value;
    const quantity = inputs[4].value;
    
    try {
        const response = await fetch('http://localhost:3000/api/admin', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                action: 'add_book', 
                title, author, isbn, category, quantity 
            })
        });
        
        const result = await response.json();
        alert(result.message);
        if (result.success) {
            e.target.reset();
            showSection('manageBooks');
        }
    } catch (error) {
        alert('Failed to add book');
    }
});

async function loadUsers() {
    try {
        const response = await fetch('http://localhost:3000/api/admin', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'get_users' })
        });
        
        const result = await response.json();
        if (result.success) {
            displayUsers(result.users);
        }
    } catch (error) {
        console.error('Error loading users:', error);
    }
}

function displayUsers(users) {
    const container = document.getElementById('usersList');
    container.innerHTML = users.map(user => `
        <div class="book-card">
            <h3>${user.name}</h3>
            <p><strong>Email:</strong> ${user.email}</p>
            <p><strong>Mobile:</strong> ${user.mobile}</p>
            <p><strong>Role:</strong> ${user.role}</p>
            <p><strong>Joined:</strong> ${new Date(user.created_at).toLocaleDateString()}</p>
            ${user.role !== 'admin' ? `<button onclick="deleteUser(${user.id})" style="background: #dc3545;">Delete User</button>` : ''}
        </div>
    `).join('');
}

async function deleteUser(userId) {
    if (confirm('Are you sure you want to delete this user?')) {
        try {
            const response = await fetch('http://localhost:3000/api/admin', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'delete_user', user_id: userId })
            });
            
            const result = await response.json();
            alert(result.message);
            if (result.success) loadUsers();
        } catch (error) {
            alert('Failed to delete user');
        }
    }
}

function logout() {
    localStorage.removeItem('user');
    window.location.href = 'index.html';
}

// Load books by default
loadAllBooks();