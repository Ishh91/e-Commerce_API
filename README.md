# E-Commerce API

A RESTful API for an e-commerce platform built with Node.js, Express, and MongoDB.

## Features

- User authentication and authorization
- Product management
- Category management
- Shopping cart functionality
- Order processing
- File uploads with Cloudinary integration

## Installation

```bash
# Clone the repository
git clone https://github.com/Ishh91/e-Commerce_API.git

# Navigate to the project directory
cd e-commerce-api

# Install dependencies
npm install

# Create .env file and add your environment variables
# See .env.example for required variables

# Start the server
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login a user

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get a specific product
- `POST /api/products` - Create a new product (Admin only)
- `PUT /api/products/:id` - Update a product (Admin only)
- `DELETE /api/products/:id` - Delete a product (Admin only)

### Categories
- `GET /api/categories` - Get all categories
- `GET /api/categories/:id` - Get a specific category
- `POST /api/categories` - Create a new category (Admin only)
- `PUT /api/categories/:id` - Update a category (Admin only)
- `DELETE /api/categories/:id` - Delete a category (Admin only)

### Cart
- `GET /api/cart` - Get user's cart
- `POST /api/cart` - Add item to cart
- `PUT /api/cart/:itemId` - Update cart item
- `DELETE /api/cart/:itemId` - Remove item from cart

### Orders
- `GET /api/orders` - Get user's orders
- `GET /api/orders/:id` - Get a specific order
- `POST /api/orders` - Create a new order
- `PUT /api/orders/:id` - Update order status (Admin only)

## Technologies Used

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Cloudinary (for image uploads)

## License

MIT