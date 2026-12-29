# E-Commerce Web Application

A full-stack e-commerce website built using HTML, CSS, JavaScript, Node.js, Express.js and MongoDB.

## Features

- User registration and login
- Secure password hashing using bcrypt
- Role-based access for Admin and User
- Product catalogue
- Add products to the store
- Edit and delete products (Admin)
- Shopping cart functionality
- Place customer orders
- View personal order history
- Admin order management
- Update order status (Pending, Processing, Shipped, Delivered, Cancelled)
- MongoDB database integration

## Technologies Used

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas
- **ODM:** Mongoose
- **Authentication:** Express Session and bcryptjs

## Installation and Setup

1. Clone this repository:

   ```bash
   git clone https://github.com/prasheetha2122/ecommerce-web-application.git
   ```

2. Navigate to the project folder:

   ```bash
   cd ecommerce-web-application
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Create a `.env` file in the project folder and add your own configuration:

   ```env
   MONGODB_URI=your_mongodb_connection_string
   SESSION_SECRET=your_private_session_secret
   NODE_ENV=development
   ```

5. Start the server:

   ```bash
   node server.js
   ```

6. Open your browser and visit:

   `http://localhost:3000`

## Admin Setup

Register a normal account first. The project owner can then assign the admin role using the `makeAdmin.js` script.

## Project Purpose

This project was developed as part of a Full Stack Development internship to gain practical experience in building a database-connected web application with authentication, product management and order tracking.