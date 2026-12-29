const mongoose = require("mongoose");
const Product = require("./Product");
require("dotenv").config();

async function seedProducts() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        await Product.deleteMany({});

        await Product.insertMany([
            {
                name: "Wireless Headphones",
                description: "Comfortable wireless headphones",
                price: 1499,
                 image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400",
                stock: 10
            },
            {
                name: "Smart Watch",
                description: "Stylish smartwatch",
                price: 2499,
                image:"https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400",
                stock: 8
            },
            {
                name: "Laptop Backpack",
                description: "Durable everyday backpack",
                price: 999,
                image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400",
                stock: 15
            },
            {
                name: "Bluetooth Speaker",
                description: "Portable music speaker",
                image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400",
                price: 1299,
                stock: 12
            }
        ]);

        console.log("Products added successfully!");
    } catch (error) {
        console.log("Error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
}

seedProducts();