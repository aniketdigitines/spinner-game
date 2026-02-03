# 📡 Spinner Game API Documentation

Base URL: `http://localhost:5000` (or your deployed URL)

---

## 🔐 1. Authentication

> Public Routes

### **Register**

Create a new user account.

- **Endpoint:** `POST /api/auth/register`
- **Body:**
  ```json
  {
    "phone": "9876543210",
    "password": "secretpassword",
    "inviteCode": "optional_code"
  }
  ```
- **Response:** (Returns auth token immediately)
  ```json
  {
    "message": "Registered successfully",
    "userId": "...",
    "token": "eeyJhbGci...",
    "walletBalance": 50
  }
  ```

### **Login**

Login to an existing account.

- **Endpoint:** `POST /api/auth/login`
- **Body:**
  ```json
  {
    "phone": "9876543210",
    "password": "secretpassword"
  }
  ```
- **Response:**
  ```json
  {
    "message": "Login successful",
    "token": "eyJhbGci...",
    "userId": "...",
    "walletBalance": 100
  }
  ```

---

## 👤 2. User Profile

> Requires Header: `Authorization: Bearer <token>`

### **Get Profile**

Get current user details.

- **Endpoint:** `GET /api/users/profile`
- **Response:**
  ```json
  {
    "_id": "65bd...",
    "username": "9876543210",
    "walletBalance": 150,
    "role": "user",
    "status": "active"
  }
  ```

---

## 🎮 3. Game & Betting

> Requires Header: `Authorization: Bearer <token>`

### **Place Bid**

Place a bet on the spinner.

- **Endpoint:** `POST /api/game/bids`
- **Body:**
  ```json
  {
    "betType": "number", // or "color"
    "betValue": "5", // Number (1-20) or Color ("red", "black", "green", "white", "yellow")
    "betAmount": 100
  }
  ```
- **Note:** Bets are only allowed when timer > 5 seconds.

### **Cancel Bid**

Cancel a bid if the round hasn't started.

- **Endpoint:** `DELETE /api/game/bids/:id`
- **Note:** Can only cancel if timer > 5 seconds.

### **My Bids**

Get history of your bets.

- **Endpoint:** `GET /api/game/bids/my`

---

## 💰 4. Wallet & Transactions

> Requires Header: `Authorization: Bearer <token>`

### **Get Balance**

Check current wallet balance.

- **Endpoint:** `GET /api/wallet/balance`

### **Get Deposit Details (UPI)**

Get the Admin's UPI ID and QR code to send money to.

- **Endpoint:** `GET /api/wallet/upi`

### **Deposit Request (Add Money)**

Tell the admin you have sent money via UPI.

- **Endpoint:** `POST /api/wallet/deposit`
- **Body:**
  ```json
  {
    "transactionId": "UPI1234567890",
    "amount": 500
  }
  ```

### **Deposit History**

See status of your deposits.

- **Endpoint:** `GET /api/wallet/transactions`

### **Withdrawal Request**

Request money to your bank.

- **Endpoint:** `POST /api/wallet/withdraw`
- **Body:**
  ```json
  {
    "amount": 1000,
    "paymentMethod": "Bank Transfer / UPI",
    "notes": "Account No: 12345, IFSC: SBIN0001"
  }
  ```

### **Withdrawal History**

See status of your withdrawals.

- **Endpoint:** `GET /api/wallet/withdrawals`

---

## 🛡️ 5. Admin Dashboard

> Requires Header: `Authorization: Bearer <admin_token>`

### **Dashboard Stats**

Get overview of users and money.

- **Endpoint:** `GET /api/admin/stats`

### **Manage Deposits**

1. **Get Pending:** `GET /api/admin/deposits/pending`
2. **Approve/Reject:** `PUT /api/admin/deposits/:id/status`
   - **Body:**
     ```json
     {
       "status": "approved", // or "rejected"
       "reason": "optional reason"
     }
     ```

### **Manage Withdrawals**

1. **Get Pending:** `GET /api/admin/withdrawals/pending`
2. **Approve/Reject:** `PUT /api/admin/withdrawals/:id/status`
   - **Body:**
     ```json
     {
       "status": "Approved", // or "Rejected"
       "reason": "Invalid Bank Details"
     }
     ```

### **Update UPI**

Change the admin QR code.

- **Endpoint:** `POST /api/admin/upi`
- **Form-Data:**
  - `upiId`: "admin@upi"
  - `qrCodeFile`: (File upload)

---

## 🎲 Socket.io Events (Real-time Game)

Connect to root URL `/`

1. **Listen: `spinnerState`**
   - Updates every second.
   - Data: `{ timer: 28, mustSpin: false, spinnerId: "...", isBreakTime: false, winner: null }`

2. **Listen: `winnerAnnounced`**
   - Triggered when spin ends.
   - Data: `{ prizeNumber: 5, winningColor: "yellow" }`

3. **Listen: `pleaseWait`**
   - Boolean (`true`/`false`) when spinner is calculating.
