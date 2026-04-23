# Full-Stack eCommerce Web Application

A production-ready, scalable, secure full-stack eCommerce platform built with Django REST Framework and React.js.

## Tech Stack

### Backend
- Django 4.2+
- Django REST Framework
- SimpleJWT for authentication
- PostgreSQL/SQLite (for development)

### Frontend
- React 18 with Vite
- Tailwind CSS
- React Router
- Axios

## Features

- User registration, login, logout
- JWT authentication
- Product listing with pagination and filtering
- Product search
- Shopping cart (persistent)
- Checkout with shipping details
- Order management
- Coupon/discount system
- Payment integration (Stripe ready)

## Project Structure

```
E-commerce/
├── backend/
│   ├── apps/
│   │   ├── users/       # User authentication
│   │   ├── products/   # Product management
│   │   ├── orders/    # Cart and orders
│   │   └── payments/   # Payment and coupons
│   ├── ecommerce/       # Django project settings
│   ├── requirements.txt
│   └── manage.py
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── context/
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Setup Instructions

### Backend Setup

1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Create virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Run migrations:
   ```bash
   python manage.py migrate
   ```

5. Run seed script:
   ```bash
   python seed.py
   ```

6. Start development server:
   ```bash
   python manage.py runserver
   ```

The API will be available at `http://localhost:8000/api/`

### Frontend Setup

1. Navigate to frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start development server:
   ```bash
   npm run dev
   ```

The frontend will be available at `http://localhost:3000`

## Environment Variables

### Backend (.env)

Create a `.env` file in the backend directory:

```env
SECRET_KEY=your-secret-key-here
DEBUG=True
USE_POSTGRES=False

# Stripe (optional)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

## API Endpoints

### Authentication
- `POST /api/users/register/` - Register new user
- `POST /api/users/login/` - Login
- `GET /api/users/profile/` - Get user profile
- `POST /api/users/change-password/` - Change password

### Products
- `GET /api/products/` - List products
- `GET /api/products/<slug>/` - Get product details
- `GET /api/products/categories/` - List categories

### Orders
- `GET /api/orders/cart/` - Get cart
- `POST /api/orders/cart/` - Add to cart
- `POST /api/orders/checkout/` - Checkout

### Payments
- `POST /api/payments/` - Create payment
- `GET /api/payments/coupons/` - List coupons

## Default Admin Credentials

After running the seed script:
- Email: admin@ecommerce.com
- Password: admin123

## License

MIT