# 🚀 How to Run CrowdFund

Follow these steps to get your Crowdfunding platform up and running on your local machine.

## Prerequisites
- **Node.js**: Installed on your system.
- **MongoDB**: Make sure your local MongoDB instance is running (usually on port 27017).

---

## Step 1: Start the Backend (API)
1. Open a terminal.
2. Navigate to the server folder:
   ```bash
   cd server
   ```
3. Install dependencies (if you haven't already):
   ```bash
   npm install
   ```
4. Start the server:
   ```bash
   npm run dev
   ```
   *The server will run at http://localhost:5000*

---

## Step 2: Start the Frontend (React)
1. Open a **SECOND** terminal window.
2. Navigate to the client folder:
   ```bash
   cd client
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the React app:
   ```bash
   npm run start
   ```
   *The website will open automatically at http://localhost:3000*

---

## 🔑 Important Configuration
Both the `/client` and `/server` folders have `.env` files. Ensure your **Stripe** and **MongoDB** keys are correctly set in those files for payments to work!

## 🛠️ Typical Development Workflow
- Backend changes: The server will auto-restart thanks to `nodemon`.
- Frontend changes: The React app will auto-refresh in your browser.
