# MarketX – Multi-Vendor E-Commerce Marketplace

MarketX is a full-stack multi-vendor e-commerce marketplace that connects customers with multiple sellers through a single platform. It provides product discovery, shopping cart, wishlist, secure payments, order management, and dedicated seller and admin dashboards.

## Features

### Customer
- User registration and login with JWT authentication.
- Browse and search products.
- Filter and sort products.
- Add products to cart and wishlist.
- Manage shopping cart and checkout.
- Online payments through Razorpay.
- View order history and track orders.
- Submit product reviews and ratings.
- Apply discount coupons.

### Seller
- Seller registration and onboarding.
- Store management.
- Create, update, and delete products.
- Manage product inventory.
- View and manage customer orders.
- Update order fulfillment status.

### Admin
- Admin dashboard and marketplace statistics.
- Manage customers and sellers.
- Approve or reject seller applications.
- Manage and moderate products.
- Monitor and manage orders.
- Manage marketplace operations.

## Technology Stack

### Frontend
- React.js
- JavaScript
- Tailwind CSS
- React Router DOM
- Axios
- Vite

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)
- bcryptjs
- Razorpay

### Tools
- Git and GitHub
- Postman
- VS Code

## Project Structure

```text
MarketX/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── validators/
│   │   ├── app.js
│   │   └── server.js
│   ├── package.json
│   └── package-lock.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── package-lock.json
│
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Ganeshyadav97/MarketX.git
cd MarketX
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=1d

CLIENT_URL=http://localhost:5173

RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

The frontend will generally be available at:

```text
http://localhost:5173
```

The backend will run at:

```text
http://localhost:5000
```

## Authentication and Authorization

MarketX uses JWT-based authentication and role-based access control.

Supported roles:
- CUSTOMER
- SELLER
- ADMIN

Protected backend routes ensure that users can access only the resources and operations permitted by their roles.

## Payment Integration

MarketX integrates Razorpay for online payment processing.

- Create payment orders.
- Verify payment signatures on the backend.
- Handle payment success and failure.
- Process payment webhooks.

Use Razorpay test credentials during development.

## Environment Variables

Never commit `.env` files or expose database credentials, JWT secrets, or payment gateway secrets in the repository.

## Future Enhancements

- Redis caching and rate limiting.
- BullMQ background job processing.
- Docker containerization.
- Microservices architecture.
- Kafka-based event-driven communication.
- AWS cloud deployment.
- Real-time order notifications.
- Monitoring and performance optimization.

## Author

**Ganesh Yadav**

GitHub: [@Ganeshyadav97](https://github.com/Ganeshyadav97)

## License

This project is currently developed for learning and portfolio purposes.
