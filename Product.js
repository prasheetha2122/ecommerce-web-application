const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    image: {
        type: String,
        default: "https://placehold.co/300x200"
    },
    stock: {
        type: Number,
        default: 10
    }
});

module.exports = mongoose.model("Product", productSchema);