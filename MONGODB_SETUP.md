# MongoDB Installation & Setup Guide (Windows)

Follow these step-by-step instructions to download, install, run, and connect to a local MongoDB Community Server on Windows.

---

## Step 1: Download & Install MongoDB Community Server

1. Visit the [MongoDB Community Server Download Page](https://www.mongodb.com/try/download/community).
2. Set the options:
   - **Version**: Select the latest stable version (e.g., `7.0.x` or `8.0.x` LTS).
   - **Platform**: `Windows`.
   - **Package**: `MSI`.
3. Click **Download** to get the installer package.
4. Run the downloaded `.msi` file.
5. In the Setup Wizard:
   - Accept the license agreement.
   - Choose **Complete** installation type.
   - Select **"Run service as Network Service user"** and check **"Install MongoDB as a Service"**. This ensures MongoDB starts automatically in the background when your computer boots.
   - Leave the default directories as is (usually `C:\Program Files\MongoDB\Server\...\data\`).
   - Uncheck or check **"Install MongoDB Compass"** (it is recommended to keep it checked to install Compass automatically, but if you want to install it separately, follow Step 4).
6. Click **Install** and wait for completion.

---

## Step 2: Verify MongoDB Service is Running

Before proceeding, let's verify that the MongoDB Windows Service is active:
1. Open the **Windows Start Menu**, type **"Services"** and open the Services desktop application.
2. Scroll down to find the service named **"MongoDB Server (MongoDB)"**.
3. Verify that its status shows **"Running"** and its startup type is set to **"Automatic"**.
4. If it is not running, right-click **MongoDB Server (MongoDB)** and click **Start**.

---

## Step 3: Download & Install MongoDB Compass

MongoDB Compass is the official GUI for MongoDB. It allows you to query your database visually.
1. If not installed during Step 1, visit the [MongoDB Compass Download Page](https://www.mongodb.com/try/download/compass).
2. Choose **Windows (x64) EXE/MSI** and click **Download**.
3. Run the installer and launch Compass.

---

## Step 4: Connecting Compass to the Database Server

1. Launch **MongoDB Compass**.
2. Under **New Connection**, paste the connection string:
   ```text
   mongodb://localhost:27017
   ```
3. Click **Connect**.
4. You will see a list of default databases (e.g. `admin`, `config`, `local`).

---

## Step 5: Creating the System Database

We will create the database and collection names required by ShopEZ Stocks:
1. In MongoDB Compass, click **Create database** (a plus icon or button).
2. Name the database exactly:
   ```text
   stock_trading_system
   ```
3. In the dialog, you must specify a collection name to create the database. Enter:
   ```text
   users
   ```
4. Click **Create Database**.
5. Once inside the database `stock_trading_system`, click **Create Collection** (the plus icon) to add the remaining three collections:
   - Create collection: `stocks`
   - Create collection: `portfolios`
   - Create collection: `transactions`

At this point, your local MongoDB server is set up, running, and populated with the correct schema structure. You can now execute the seeder script in the backend directory (`npm run seed`) to fill these collections with initial mock data!
