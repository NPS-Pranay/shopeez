# ShopEZ Stocks - Full-Stack MERN Stock Trading System

ShopEZ Stocks is an industry-level, production-ready virtual stock trading simulation platform built using the MERN stack (MongoDB, Express.js, React.js, Node.js). Users can register secure accounts, obtain $10,000 in virtual cash, search stocks, view performance trend lines, execute virtual buy/sell trades, and track their portfolio return values. Administrators can monitor system analytics, listing catalogs, trader registries, and audit transactions.

---

## Folder Structure

```
/
├── backend/                  # Node.js + Express.js Backend Server
│   ├── config/               # Database configurations (db.js)
│   ├── controllers/          # Business logic controllers (auth, stock, trade, etc.)
│   ├── middleware/           # JWT authenticators & Error handlers
│   ├── models/               # Mongoose DB Schemas (User, Stock, Portfolio, Transaction)
│   ├── routes/               # API route maps (authRoutes, stockRoutes, etc.)
│   ├── utils/                # DB Seeder & Response Formatter utilities
│   ├── server.js             # Express app entry script
│   ├── package.json          # Node dependency configurations
│   └── .env                  # Backend environments (Port, MONGO_URI, JWT_SECRET)
│
├── frontend/                 # React.js + Vite Client App
│   ├── src/
│   │   ├── components/       # Reusable components (Navbar, Sidebar, TradeModal, etc.)
│   │   ├── pages/            # Core views (Dashboard, Market, StockDetails, Admin, etc.)
│   │   ├── layouts/          # Layout wraps (DashboardLayout)
│   │   ├── services/         # Axios API connection handlers (stockService, tradeService, etc.)
│   │   ├── context/          # Context API providers (AuthContext, ThemeContext)
│   │   ├── hooks/            # Custom context custom hooks (useAuth, useTheme)
│   │   ├── utils/            # Number formatters and currency helpers
│   │   ├── routes/           # Routing dispatch maps (AppRoutes)
│   │   ├── App.jsx           # Bootstrapper
│   │   ├── index.css         # Global stylesheets (Themes, transitions, tables)
│   │   └── main.jsx          # Mount loader
│   ├── index.html            # Core entry HTML
│   ├── package.json          # Client dependencies (React-router, Bootstrap, Chart.js)
│   └── vite.config.js        # Vite configs with dev proxy rules
│
└── ShopEZ_Stocks_Postman_Collection.json  # Pre-compiled API testing collection
```

---

## Database Design (Mongoose Schemas)

### 1. Users Collection
Stores credentials, roles, and current virtual cash balance:
- `name` (String, required): User's full name.
- `email` (String, required, unique): Login email address.
- `password` (String, required): Hashed password using `bcryptjs`.
- `role` (String, enum: `['USER', 'ADMIN']`): Access controls. Defaults to `USER`.
- `walletBalance` (Number): Virtual dollar cash, defaults to `10000.00`.
- `createdAt` / `updatedAt` (Timestamps).

### 2. Stocks Collection
Stores stocks data, daily changes, and price points array for Chart.js rendering:
- `symbol` (String, required, unique, uppercase): Stock trading symbol (e.g. `AAPL`).
- `companyName` (String, required): Corporate entity name.
- `currentPrice` (Number, required): Current trading value.
- `marketCap` (Number, required): Total valuation.
- `sector` (String, required): Category classification (e.g. `Technology`).
- `volume` (Number): Number of mock shares traded.
- `changePercent` (Number): Price fluctuation change percentage.
- `historicalData` (Array of objects: `{ date: Date, price: Number }`): Used to render Line charts.

### 3. Portfolios Collection
Stores open securities holdings for each trader:
- `userId` (ObjectId, ref User, unique): Owning trader reference.
- `holdings` (Array of objects):
  - `stockId` (ObjectId, ref Stock)
  - `symbol` (String)
  - `quantity` (Number): Total shares owned.
  - `averagePrice` (Number): Price basis cost average.
- `totalInvestment` (Number): Cumulative cost basis price.
- `currentValue` (Number): Real-time portfolio valuation based on current market prices.
- `profitLoss` (Number): Valuation minus Investment (`currentValue - totalInvestment`).

### 4. Transactions Collection
Audit log of all system trade orders:
- `userId` (ObjectId, ref User): Trader that placed the order.
- `stockId` (ObjectId, ref Stock): Target equity reference.
- `symbol` (String): Equity symbol.
- `transactionType` (String, enum: `['BUY', 'SELL']`): Type of transaction.
- `quantity` (Number): Number of shares traded.
- `purchasePrice` (Number): Execution share price.
- `totalAmount` (Number): Total transaction dollar value (`quantity * purchasePrice`).
- `createdAt` (Timestamp): Date of transaction.

---

## Environment Configuration

### Backend: `backend/.env`
Create a `.env` file in the `backend` folder:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/stock_trading_system
JWT_SECRET=shopez_stocks_super_secret_jwt_key_12345
NODE_ENV=development
```

### Frontend: `frontend/.env`
Create a `.env` file in the `frontend` folder:
```env
VITE_API_URL=/api
```

---

## Running the Application

### Step 1: Install Dependencies
Open two terminals to run both components.

**Backend Terminal:**
```bash
cd backend
npm install
```

**Frontend Terminal:**
```bash
cd frontend
npm install
```

### Step 2: Seed the Database
Ensure your MongoDB service is running, then populate mock stocks and default credentials:
```bash
cd backend
npm run seed
```
*Note: Seeding creates two default accounts:*
- **Standard User**: `john@gmail.com` | Password: `password123` (starts with $10,000)
- **Admin User**: `admin@shopez.com` | Password: `adminpassword123` (starts with $100,000)

### Step 3: Start Servers

**Run Backend:**
```bash
cd backend
npm run dev
```

**Run Frontend:**
```bash
cd frontend
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your web browser.

---

## API Testing with Postman
1. Import `ShopEZ_Stocks_Postman_Collection.json` into Postman.
2. Under collection variables, update `TOKEN` or `ADMIN_TOKEN` with the JWT returned on login API responses.
3. Test authentication endpoints, stock catalog listing, buy/sell trades, and admin metrics.
