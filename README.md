# ✨ Spark Web Competition

![Project Status](https://img.shields.io/badge/Status-Active-success?style=for-the-badge)
![License](https://img.shields.io/badge/License-ISC-blue?style=for-the-badge)
![Node](https://img.shields.io/badge/Node.js-v16+-green?style=for-the-badge&logo=node.js)
![React](https://img.shields.io/badge/React-v18+-blue?style=for-the-badge&logo=react)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-v12+-336791?style=for-the-badge&logo=postgresql)

> A state-of-the-art e-commerce platform designed for the Spark Web Competition, featuring a robust admin dashboard, seamless customer experience, and a powerful backend.

---

## 🚀 Features

### 🛍️ Customer Portal
- **Dynamic Product Catalog**: Browse products by categories with advanced filtering.
- **Smart Cart & Checkout**: Seamless shopping experience with secure checkout flow.
- **User Accounts**: Manage profiles, view order history, and track shipments.
- **Wishlist**: Save favorite items for later.
- **Reviews & Ratings**: Share feedback on products.

### 👨‍💻 Admin Dashboard
- **Order Management**: View, filter, and manage customer orders efficiently.
- **Product Management**: Add, edit, and remove products and categories.
- **Analytics**: Insightful data on sales and user activity.

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: React (Create React App)
- **Styling**: CSS3 (Custom responsive design)
- **State Management**: Context API / Hooks
- **Routing**: React Router

### Backend
- **Server**: Node.js with Express
- **Database**: PostgreSQL
- **ORM/Querying**: `pg` (node-postgres)
- **Authentication**: JWT (JSON Web Tokens)

---

## 👥 Developers

This project is proudly developed by:

| Name | Role |
|------|------|
| **Muhammad Anas** | Lead Developer / Full Stack Engineer |
| **Syed Ashir Ali** | Lead Developer / Full Stack Engineer |

---

## ⚙️ Installation & Setup

Follow these steps to get the project running on your local machine.

### Prerequisites
- [Node.js](https://nodejs.org/) (v16 or higher)
- [PostgreSQL](https://www.postgresql.org/) (v12 or higher)

### 1. Clone & Install Dependencies

```bash
# Install dependencies for both frontend and backend
npm run install:all
```

### 2. Database Setup

Create a PostgreSQL database named `spark_competition`.

```bash
# Create database
createdb spark_competition
```

Run the migrations to set up the schema:

```bash
cd backend
npm run migrate
cd ..
```

### 3. Environment Configuration

Set up your environment variables.

**Backend (`backend/.env`)**
```env
PORT=5000
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_HOST=localhost
DB_PORT=5432
DB_NAME=spark_competition
JWT_SECRET=your_jwt_secret
```

**Frontend (`frontend/.env`)**
```env
REACT_APP_API_URL=http://localhost:5000
```

### 4. Run the Application

Start both the backend and frontend servers:

```bash
# Terminal 1: Backend
npm run dev:backend

# Terminal 2: Frontend
npm run dev:frontend
```

---

## 🗄️ Database Schema

The database `online_shopping` consists of the following key tables:

1.  **users**: Stores customer and admin account details.
2.  **categories**: Hierarchical product categories.
3.  **products**: Main product catalog with pricing and stock.
4.  **orders**: Central table for customer orders.
5.  **order_items**: Links products to orders.
6.  **cart**: Temporary storage for user shopping sessions.
7.  **reviews**: Product ratings and comments.
8.  **payments**: Transaction records.

> **Note**: All tables are automatically created when running `npm run migrate`.

---

## 🤝 Contributing

Contributions are welcome! Please fork the repository and submit a pull request.

---

Made with ❤️ by **Muhammad Anas** & **Syed Ashir Ali**
