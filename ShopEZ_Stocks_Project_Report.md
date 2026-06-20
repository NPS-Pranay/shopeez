# Full Stack Development with MERN
## Project Documentation Report

### 1. Introduction
#### Project Title
**ShopEZ Stocks – Full Stack Stock Trading System**

#### Team Members
| Name | Role |
| :--- | :--- |
| Pushkar Rao Laxmaiahgari | Individual Developer (Frontend, Backend, Database Design, Testing & Deployment) |

---

### 2. Project Overview
#### Purpose
**ShopEZ Stocks** is a modern Full Stack Stock Trading Simulation Application developed using the MERN Stack (MongoDB, Express.js, React.js, and Node.js). The primary goal of this project is to provide users with a secure, real-time trading simulator to browse stocks, view interactive performance charts, execute virtual buy and sell orders, and monitor overall portfolio performance. 

The platform is designed to offer a user-friendly interface, secure JWT authentication, virtual wallet tracking, automatic profit/loss calculation, and an admin dashboard to manage listings, inspect system logs, and view platform metrics.

#### Features
- **Secure Authentication**: User registration and login with encrypted passwords (bcryptjs) and JWT tokens.
- **Interactive Dashboard**: Total portfolio valuation, cash balance (buying power), and aggregate returns metrics.
- **Stock Market Listings**: Searching, sector filtering, and paginated lists of securities.
- **Real-Time Simulation Trading**: Ability to execute virtual BUY and SELL orders using virtual wallet cash (starts at $10,000.00).
- **Interactive Price Graphs**: Line charts representing historical price trend lines using Chart.js.
- **Portfolio Tracking**: Dynamic valuation calculations, security shares breakdown, and sector distribution doughnut charts.
- **Transaction Logs**: Audit logs of all user transaction history.
- **Profile Customization**: Password security panels and instant simulation cash top-ups.
- **Admin Command Suite**: Manage users, list new stock symbols, update live prices, and audit all platform trades.

---

### 3. Architecture

#### Frontend Architecture
The frontend is developed using React.js and follows a component-based structure. Reusable UI components are used to improve maintainability and scalability.

Major frontend modules include:
- **Authentication**: Register/Login views and protected route guards.
- **Dashboard**: Net worth calculators, S&P benchmarks, and sector doughnuts.
- **Market**: Searchable, categorised lists of securities.
- **Stock Details**: Line charts of performance history and inline trade forms.
- **Portfolio**: Position spreadsheets and return calculators.
- **Transactions**: Log registries.
- **Profile**: Security settings and wallet top-ups.
- **Admin panel**: User databases, metrics, and stock editors.

State management is handled via the React Context API (Auth and Theme providers), while Axios manages backend API requests.

#### Backend Architecture
The backend is built using Node.js and Express.js following the MVC (Model-View-Controller) architecture.

##### Components:
- **Models**: Handles MongoDB schemas and database validations using Mongoose.
- **Controllers**: Contains business trade logic, password hashing, and user metrics calculations.
- **Routes**: Manages API endpoint maps.
- **Middleware**: Handles JWT verification, logging, and global error catches.

#### Database Architecture
MongoDB is used as the primary database. Collections include:
- **users**: Stores usernames, hashed credentials, roles (USER, ADMIN), and wallet balances.
- **stocks**: Stores symbols, names, current prices, sector categories, volume, changes, and historical arrays.
- **portfolios**: Tracks individual user holdings, average cost basis, valuations, and net returns.
- **transactions**: Log registry of all buy and sell actions.

---

### 4. Setup Instructions

#### Prerequisites
Install the following software:
- **Node.js** (LTS version)
- **MongoDB Community Server** and **MongoDB Compass**
- **Git**
- **VS Code** (or any preferred code editor)

#### Installation

##### 1. Clone Repository
```bash
git clone <repository-url>
```

##### 2. Frontend Setup
```bash
cd frontend
npm install
```

##### 3. Backend Setup
```bash
cd backend
npm install
```

##### 4. Configure Environment Variables
Create a `.env` file in the `backend` directory:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/stock_trading_system
JWT_SECRET=shopez_stocks_super_secret_jwt_key_12345
NODE_ENV=development
```

---

### 5. Folder Structure

#### Client (Frontend)
```text
frontend/
├── public/
├── src/
│   ├── assets/
│   ├── components/       # Navbar, Sidebar, TradeModal, ProtectedRoute
│   ├── context/          # AuthContext, ThemeContext
│   ├── hooks/            # useAuth, useTheme
│   ├── layouts/          # DashboardLayout
│   ├── pages/            # Dashboard, Market, StockDetails, Portfolio, etc.
│   ├── routes/           # AppRoutes
│   ├── services/         # api, stockService, tradeService, adminService
│   ├── utils/            # formatters
│   ├── App.jsx
│   ├── index.css         # CSS themes and custom transitions
│   └── main.jsx
├── package.json
└── vite.config.js
```

#### Server (Backend)
```text
backend/
├── config/               # db.js
├── controllers/          # authController, stockController, etc.
├── middleware/           # authMiddleware, errorMiddleware
├── models/               # User, Stock, Portfolio, Transaction
├── routes/               # authRoutes, stockRoutes, etc.
├── utils/                # seeder, responseFormatter
├── server.js
└── package.json
```

---

### 6. Running the Application

#### Start Backend Server
Ensure your local MongoDB service is running:
```bash
cd backend
npm run seed     # Seeds default stocks and user accounts
npm run dev      # Starts API server on http://localhost:5000
```

#### Start Frontend Server
```bash
cd frontend
npm run dev      # Starts React client on http://localhost:3000
```

---

### 7. API Documentation

#### Authentication APIs
- **Register User**: `POST /api/auth/register` (Public)
- **Login User**: `POST /api/auth/login` (Public)
- **Get Profile**: `GET /api/auth/profile` (Private)
- **Wallet Top-up**: `POST /api/auth/topup` (Private)

#### Stocks APIs
- **Get All Stocks**: `GET /api/stocks` (Public)
- **Get Stock By ID**: `GET /api/stocks/:id` (Public)
- **Create Stock**: `POST /api/stocks` (Private/Admin)
- **Update Stock**: `PUT /api/stocks/:id` (Private/Admin)
- **Delete Stock**: `DELETE /api/stocks/:id` (Private/Admin)

#### Portfolio & Trading APIs
- **Get Portfolio**: `GET /api/portfolio` (Private)
- **Get Transactions Log**: `GET /api/portfolio/history` (Private)
- **Buy Stock Order**: `POST /api/trade/buy` (Private)
- **Sell Stock Order**: `POST /api/trade/sell` (Private)

#### Admin APIs
- **Get Users**: `GET /api/admin/users` (Private/Admin)
- **Get Transactions**: `GET /api/admin/transactions` (Private/Admin)
- **Delete User**: `DELETE /api/admin/user/:id` (Private/Admin)
- **Get Analytics**: `GET /api/admin/analytics` (Private/Admin)

---

### 8. Authentication
Authentication is implemented using JSON Web Tokens (JWT).

#### Authentication Process
1. User logs in with email and password.
2. The server compares password hashes using bcryptjs.
3. Upon validation, a JWT token containing user ID is signed using a secret key.
4. The client stores the token in `localStorage` and appends it to all subsequent requests inside the `Authorization` header (`Bearer <token>`).
5. Protected routes intercept the token to identify user scope and authorize transactions.

---

### 9. User Interface
The application features a modern dark/light premium dashboard interface using CSS variable theme controls and responsive grid structures.

#### Main Screens
- **Marketing Landing Page**: Presentation and entrance shortcuts.
- **Login & Register**: Forms with front-end validation.
- **Dashboard**: Net worth panels, indices lines, and sector allocations.
- **Market Search**: Listed stocks, search inputs, and trading overlays.
- **Stock Details View**: Large price charts, stats, and trading terminal.
- **Portfolio Sheet**: Current holdings, average costs, valuations, and returns.
- **Transaction Logs**: Time-stamped execution logs.
- **User Profile**: Account details and mock cash deposit forms.
- **Admin Dashboard**: System logs, user lists, and stock asset manager.

---

### 10. Testing

#### Testing Strategy
The application undergoes structured testing at multiple levels to ensure system stability and calculation accuracy.

#### Types of Testing
- **Unit Testing**: Validation of schemas, email syntax, and quantity thresholds.
- **API Integration Testing**: Testing route authorizations, token validation, and correct request formatting.
- **UI Functional Testing**: Verifying theme changes, paginated shifts, and modal toggle transitions.

#### Tools Used
- **Postman**: Automating API validation checks.
- **Chrome Developer Tools**: Profiling request timelines and state adjustments.
- **Manual Audits**: Placing test trades to verify that wallet balances and holdings update correctly.

---

### 11. Known Issues
- Real-time stock prices are simulated locally and do not pull live feeds from external APIs (like Yahoo Finance).
- Password change requires current password validation, but does not enforce complex character requirements.
- Advanced indicators (like MACD, RSI) are currently not rendered in charts.

---

### 12. Future Enhancements
- Integration of a live financial API (like Finnhub or Alpha Vantage) to fetch active market feeds.
- Interactive multi-line chart comparison options for comparing portfolios with benchmarks.
- SMS or Email trade execution alerts.
- Two-Factor Authentication (2FA) for trader login security.

---

### Conclusion
**ShopEZ Stocks** is a complete, production-ready stock trading simulation platform. It implements secure authorization, state management, complex database relationships, and modern responsive design layouts. The platform successfully provides a risk-free environment for users to learn and practice equity trading concepts.
