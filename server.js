const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const bcrypt = require('bcrypt');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// Database connection
const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'library_management'
};

// Auth routes
app.post('/api/auth', async (req, res) => {
    const { action, email, password, name, mobile, address } = req.body;
    
    try {
        const connection = await mysql.createConnection(dbConfig);
        
        if (action === 'login') {
            const [rows] = await connection.execute(
                'SELECT * FROM users WHERE email = ?', [email]
            );
            
            if (rows.length > 0 && await bcrypt.compare(password, rows[0].password)) {
                const user = { ...rows[0] };
                delete user.password;
                res.json({ success: true, user });
            } else {
                res.json({ success: false, message: 'Invalid credentials' });
            }
        } else if (action === 'signup') {
            const hashedPassword = await bcrypt.hash(password, 10);
            await connection.execute(
                'INSERT INTO users (name, email, mobile, address, password) VALUES (?, ?, ?, ?, ?)',
                [name, email, mobile, address, hashedPassword]
            );
            res.json({ success: true, message: 'Registration successful' });
        }
        
        await connection.end();
    } catch (error) {
        res.json({ success: false, message: 'Database error' });
    }
});

// Books routes
app.post('/api/books', async (req, res) => {
    const { action, user_id, book_id, issue_id } = req.body;
    
    try {
        const connection = await mysql.createConnection(dbConfig);
        
        if (action === 'get_books') {
            const [rows] = await connection.execute('SELECT * FROM books WHERE available > 0');
            res.json({ success: true, books: rows });
        } else if (action === 'issue_book') {
            await connection.beginTransaction();
            await connection.execute(
                'INSERT INTO book_issues (user_id, book_id, issue_date) VALUES (?, ?, ?)',
                [user_id, book_id, new Date().toISOString().split('T')[0]]
            );
            await connection.execute(
                'UPDATE books SET available = available - 1 WHERE id = ?', [book_id]
            );
            await connection.commit();
            res.json({ success: true, message: 'Book issued successfully' });
        } else if (action === 'return_book') {
            await connection.beginTransaction();
            await connection.execute(
                'UPDATE book_issues SET status = "returned", return_date = ? WHERE id = ?',
                [new Date().toISOString().split('T')[0], issue_id]
            );
            await connection.execute(
                'UPDATE books SET available = available + 1 WHERE id = (SELECT book_id FROM book_issues WHERE id = ?)',
                [issue_id]
            );
            await connection.commit();
            res.json({ success: true, message: 'Book returned successfully' });
        } else if (action === 'get_user_books') {
            const [rows] = await connection.execute(
                'SELECT bi.*, b.title, b.author FROM book_issues bi JOIN books b ON bi.book_id = b.id WHERE bi.user_id = ? AND bi.status = "issued"',
                [user_id]
            );
            res.json({ success: true, books: rows });
        }
        
        await connection.end();
    } catch (error) {
        res.json({ success: false, message: 'Database error' });
    }
});

// User profile routes
app.post('/api/profile', async (req, res) => {
    const { action, user_id, name, mobile, address } = req.body;
    
    try {
        const connection = await mysql.createConnection(dbConfig);
        
        if (action === 'update_profile') {
            await connection.execute(
                'UPDATE users SET name = ?, mobile = ?, address = ? WHERE id = ?',
                [name, mobile, address, user_id]
            );
            res.json({ success: true, message: 'Profile updated successfully' });
        } else if (action === 'delete_profile') {
            await connection.execute('DELETE FROM users WHERE id = ?', [user_id]);
            res.json({ success: true, message: 'Profile deleted successfully' });
        }
        
        await connection.end();
    } catch (error) {
        res.json({ success: false, message: 'Database error' });
    }
});

// Admin routes
app.post('/api/admin', async (req, res) => {
    const { action, title, author, isbn, category, quantity, book_id, user_id } = req.body;
    
    try {
        const connection = await mysql.createConnection(dbConfig);
        
        if (action === 'get_all_books') {
            const [rows] = await connection.execute('SELECT * FROM books ORDER BY title');
            res.json({ success: true, books: rows });
        } else if (action === 'add_book') {
            await connection.execute(
                'INSERT INTO books (title, author, isbn, category, quantity, available) VALUES (?, ?, ?, ?, ?, ?)',
                [title, author, isbn, category, quantity, quantity]
            );
            res.json({ success: true, message: 'Book added successfully' });
        } else if (action === 'delete_book') {
            await connection.execute('DELETE FROM books WHERE id = ?', [book_id]);
            res.json({ success: true, message: 'Book deleted successfully' });
        } else if (action === 'get_users') {
            const [rows] = await connection.execute(
                'SELECT id, name, email, mobile, role, created_at FROM users ORDER BY created_at DESC'
            );
            res.json({ success: true, users: rows });
        } else if (action === 'delete_user') {
            await connection.beginTransaction();
            await connection.execute('DELETE FROM book_issues WHERE user_id = ?', [user_id]);
            await connection.execute('DELETE FROM users WHERE id = ?', [user_id]);
            await connection.commit();
            res.json({ success: true, message: 'User deleted successfully' });
        }
        
        await connection.end();
    } catch (error) {
        res.json({ success: false, message: 'Database error' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});