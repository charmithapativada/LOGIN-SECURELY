# 🛡️ Secure Login System with 2FA

A professional-grade, secure authentication system built with Node.js, Express, and SQLite. This project focuses on modern security best practices and a premium user experience.

## ✨ Key Features

- **🔐 Robust Security**:
  - **Password Hashing**: Industry-standard `bcryptjs` hashing for all passwords.
  - **SQL Injection Protection**: Uses SQLite with **parameterized queries** (prepared statements) to neutralize injection attacks.
  - **Session Management**: Secure server-side sessions using `express-session` with `HttpOnly` cookies.
  - **Security Headers**: Integrated `helmet` middleware for advanced browser security.
- **📱 Two-Factor Authentication (2FA)**:
  - Supports TOTP (Time-based One-Time Password).
  - Compatible with **Google Authenticator**, **Authy**, and **Microsoft Authenticator**.
  - QR Code generation for easy setup.
- **🎨 Premium UI/UX**:
  - **Glassmorphism Design**: Modern, transparent dark-mode interface.
  - **Micro-animations**: Smooth transitions and hover effects using CSS.
  - **Responsive**: Fully optimized for desktop and mobile devices.

## 🛠️ Technology Stack

- **Backend**: Node.js, Express
- **Database**: SQLite (via `sqlite3` and `sqlite` wrapper)
- **Security**: Bcryptjs, Speakeasy (TOTP), Helmet, Express-Session
- **Frontend**: HTML5, CSS3 (Vanilla), JavaScript (ES6+)

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) installed on your machine.

### Installation

1.  **Clone the repository** (or copy the files):
    ```bash
    cd secure-login-system
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Start the server**:
    ```bash
    npm start
    ```

### Usage

1.  Open your browser and navigate to `http://localhost:5000`.
2.  **Register** a new account.
3.  **Sign in** with your credentials.
4.  Once in the **Dashboard**, click "Enable 2FA".
5.  Scan the QR code with your mobile authenticator app.
6.  Enter the 6-digit code to verify and enable 2FA.
7.  The next time you log in, you will be prompted for your 2FA token.

## 📁 Project Structure

- `server.js`: Entry point, middleware, and route definitions.
- `authController.js`: Business logic for registration, login, and 2FA.
- `db.js`: Database connection and table initialization.
- `index.html`: Unified Login/Register frontend.
- `dashboard.html`: Secure area for authenticated users.
- `style.css`: All premium design tokens and layout styles.
- `script.js`: Frontend API interaction and UI logic.

## 🛡️ Security Note

This project is designed for educational purposes and demonstrates critical security concepts like SQL injection protection and password hashing. For production use, ensure you use a production-ready session store (like Redis) and serve the application over HTTPS.

---
Developed with ❤️ for Advanced Coding Security.
