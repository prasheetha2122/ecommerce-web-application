
const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const session = require("express-session");
const MongoStore = require("connect-mongo").default;
const path = require("path");

const Product = require("./Product");
const User = require("./User");
const Order = require("./Order");

dotenv.config();

const app = express();

app.set("trust proxy", 1);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname));

// Session
app.use(
    session({
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        store: MongoStore.create({
            mongoUrl: process.env.MONGODB_URI
        }),
        cookie: {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 1000 * 60 * 60 * 24
        }
    })
);

// MongoDB Connection
async function connectDatabase() {
    console.log("Checking MongoDB connection...");

    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("MongoDB connected successfully!");
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
    }
}

connectDatabase();

// Home Page
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

// Get Products
app.get("/api/products", async (req, res) => {
    try {
        const products = await Product.find();
        res.json(products);
    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch products"
        });
    }
});

// User Registration
app.post("/api/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Please fill in all fields"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(400).json({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: "user"
        });

        await newUser.save();

        res.status(201).json({
            message: "Registration successful!"
        });

    } catch (error) {
        res.status(500).json({
            message: "Registration failed"
        });
    }
});

// User Login
app.post("/api/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        });

        if (!user) {
            return res.status(400).json({
                message: "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(400).json({
                message: "Invalid email or password"
            });
        }

        req.session.userId = user._id;
        req.session.role = user.role;

        res.json({
            message: "Login successful!",
            user: {
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Login failed"
        });
    }
});

// User Logout
app.post("/api/logout", (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                message: "Logout failed"
            });
        }

        res.clearCookie("connect.sid");

        res.json({
            message: "Logged out successfully!"
        });
    });
});

// Get Current User
app.get("/api/me", async (req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({
                message: "Please log in"
            });
        }

        const user = await User.findById(
            req.session.userId
        ).select("-password");

        if (!user) {
            return res.status(401).json({
                message: "User not found"
            });
        }

        res.json(user);

    } catch (error) {
        res.status(500).json({
            message: "Unable to get user details"
        });
    }
});

// Place Order
app.post("/api/orders", async (req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({
                message: "Please log in to place an order"
            });
        }

        const { items } = req.body;

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                message: "Your cart is empty"
            });
        }

        let totalAmount = 0;
        const orderItems = [];

        for (const item of items) {
            const product = await Product.findById(item.productId);
            const quantity = Number(item.quantity);

            if (!product || !Number.isInteger(quantity) || quantity < 1) {
                return res.status(400).json({
                    message: "Invalid product or quantity"
                });
            }

            if (product.stock < quantity) {
                return res.status(400).json({
                    message: `Not enough stock for ${product.name}`
                });
            }

            totalAmount += product.price * quantity;

            orderItems.push({
                product: product._id,
                quantity
            });
        }

        const newOrder = new Order({
            user: req.session.userId,
            items: orderItems,
            totalAmount
        });

        await newOrder.save();

        for (const item of orderItems) {
            await Product.findByIdAndUpdate(item.product, {
                $inc: {
                    stock: -item.quantity
                }
            });
        }

        res.status(201).json({
            message: "Order placed successfully!",
            order: newOrder
        });

    } catch (error) {
        console.error("Order error:", error);

        res.status(500).json({
            message: "Unable to place order"
        });
    }
});

// Admin Access Middleware
function requireAdmin(req, res, next) {
    if (!req.session.userId || req.session.role !== "admin") {
        return res.status(403).json({
            message: "Access denied. Admin only."
        });
    }

    next();
}

// Admin: Add Product

// Admin: Edit Product

// Admin: Delete Product
app.delete("/api/products/:id", requireAdmin, async (req, res) => {
    try {
        const deletedProduct = await Product.findByIdAndDelete(
            req.params.id
        );

        if (!deletedProduct) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.json({
            message: "Product deleted successfully!"
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to delete product"
        });
    }
});

app.put("/api/products/:id", requireAdmin, async (req, res) => {
    try {
        const { name, description, price, image, stock } = req.body;

        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id,
            {
                name,
                description,
                price,
                image,
                stock
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedProduct) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.json({
            message: "Product updated successfully!",
            product: updatedProduct
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to update product"
        });
    }
});

app.post("/api/products", requireAdmin, async (req, res) => {
    try {
        const { name, description, price, image, stock } = req.body;

        if (!name || !description || price === undefined) {
            return res.status(400).json({
                message: "Please provide product name, description and price"
            });
        }

        const newProduct = new Product({
            name,
            description,
            price: Number(price),
            image,
            stock: stock === undefined ? 10 : Number(stock)
        });

        await newProduct.save();

        res.status(201).json({
            message: "Product added successfully!",
            product: newProduct
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to add product"
        });
    }
});

// Admin: View All Orders

// Admin: Update Order Status
app.put("/api/admin/orders/:id", requireAdmin, async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            "Pending",
            "Processing",
            "Shipped",
            "Delivered",
            "Cancelled"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid order status"
            });
        }

        const updatedOrder = await Order.findByIdAndUpdate(
            req.params.id,
            { status },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedOrder) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        res.json({
            message: "Order status updated successfully!",
            order: updatedOrder
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to update order status"
        });
    }
});

app.get("/api/admin/orders", requireAdmin, async (req, res) => {
    try {
        console.log("ADMIN ORDERS ROUTE CALLED");
        console.log("Connected database:", mongoose.connection.name);

        const allOrders = await Order.find();

        console.log("Total orders found:", allOrders.length);

        const orders = await Order.find()
            .populate("user", "name email")
            .populate("items.product")
            .sort({ createdAt: -1 });

        console.log("Populated orders:", orders.length);

        res.json(orders);

    } catch (error) {
        console.error("Admin orders error:", error);
        res.status(500).json({
            message: "Unable to fetch orders"
        });
    }
});
// Get My Orders
app.get("/api/orders", async (req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({
                message: "Please log in"
            });
        }

        const orders = await Order.find({
            user: req.session.userId
        })
        .populate("items.product")
        .sort({ createdAt: -1 });

        res.json(orders);

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch orders"
        });
    }
});

// Start Server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`E-Commerce server running on port ${PORT}`);
});
