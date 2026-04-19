# CrowdFund 🚀
A full-stack Crowdfunding Platform built with the MERN stack (MongoDB, Express, React, Node.js) and Stripe.

![License](https://img.shields.io/badge/license-MIT-blue)
![React](https://img.shields.io/badge/React-18.0-blue)
![Node](https://img.shields.io/badge/Node.js-18.X-green)

CrowdFund is a Kickstarter-clone platform that allows creators to post their ideas, set funding goals, and accept secure pledges via Stripe. Backers can browse categories, monitor live funding progress, and manage their pledge history.

## 🌟 Key Features
- **Role-Based Authentication**: Secure JWT flow separating 'Creators', 'Backers', and 'Admins'.
- **Campaign Management**: Full CRUD operations for creating projects, setting financial goals, and managing deadlines.
- **Pledge Tiers**: Incentive-based rewards system for different backing amounts.
- **Stripe Integration**: Real-time payments securely verified via Stripe Webhooks.
- **Admin Dashboard**: Absolute moderation control allowing admins to suspend malicious campaigns or remove users.
- **Dynamic Progression**: Progress bars and countdown timers reflecting live campaign statistics.
- **Secure Architecture**: Hardened backend utilizing `bcrypt`, `helmet`, rate-limiting, and validation schemas.

## 🛠️ Tech Stack
- **Frontend**: React 18, React Router v6, Tailwind CSS, Context API.
- **Backend**: Node.js, Express.js.
- **Database**: MongoDB (Mongoose ODM).
- **Payment Processing**: Stripe API.
- **Emails**: Nodemailer / Mailtrap fallback.

## ⚙️ Local Installation
### 1. Clone the repository
```bash
git clone https://github.com/knarendrakumar187/CrowdFund-push
cd fundforge
```

### 2. Backend Setup
Navigate into the server folder:
```bash
cd server
npm install
```
Create a `.env` file inside the `server/` root:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/crowdfund
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
## Optional email settings
SMTP_HOST=sandbox.smtp.mailtrap.io
SMTP_PORT=2525
SMTP_EMAIL=your_user
SMTP_PASSWORD=your_pass
```
Start the backend server:
```bash
npm run dev
```

### 3. Frontend Setup
Open a new terminal and navigate to the client folder:
```bash
cd client
npm install
```
Create a `.env` file inside the `client/` root:
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_STRIPE_PUBLIC_KEY=pk_test_...
```
Start the React application:
```bash
npm run start
```

## 📸 Screenshots
*(Add screenshots of your UI here!)*

## 📄 License
This project is licensed under the MIT License.
