# Library Management System

A complete web-based library management system built with HTML, CSS, JavaScript, Node.js/Express, and MySQL.

## Features

### User Features
- User registration and login
- Browse available books
- Issue books
- Return books
- View issued books
- Update profile
- Delete profile

### Admin Features
- Admin login
- Manage books (add, view, delete)
- Manage users (view, delete)
- View all book transactions

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Database Setup
1. Install MySQL
2. Create database using `database.sql`
3. Update database config in `server.js` if needed

### 3. Start Server
```bash
npm start
# or for development
npm run dev
```

### 4. Default Login Credentials
- **Admin Login:**
  - Email: admin@library.com
  - Password: admin123

### 5. Access the Application
- Open: http://localhost:3000

## File Structure
```
library-management/
├── index.html          # Login/Signup page
├── dashboard.html      # User dashboard
├── admin.html         # Admin panel
├── server.js          # Node.js Express server
├── package.json       # Dependencies
├── database.sql       # Database structure
├── css/
│   └── style.css      # Responsive styles
└── js/
    ├── auth.js        # Authentication logic
    ├── dashboard.js   # User dashboard logic
    └── admin.js       # Admin panel logic
```

## Technologies Used
- **Frontend:** HTML5, CSS3, JavaScript (ES6+)
- **Backend:** Node.js, Express.js
- **Database:** MySQL
- **Security:** bcrypt for password hashing
- **Design:** Responsive design with CSS Grid and Flexbox

## API Endpoints
- `POST /api/auth` - Login/Signup
- `POST /api/books` - Book operations
- `POST /api/profile` - Profile management
- `POST /api/admin` - Admin operations

## Key Features Implementation
- **Responsive Design:** Mobile-first approach
- **Security:** bcrypt password hashing
- **Database Transactions:** Data consistency
- **RESTful API:** Clean endpoint structure
- **CRUD Operations:** Complete functionality