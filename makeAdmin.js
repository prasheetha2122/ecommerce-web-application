
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const User = require("./User");

dotenv.config();

async function makeAdmin() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        const email = process.argv[2];

        if (!email) {
            console.log("Please provide your registered email.");
            return;
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            console.log("User not found. Register first.");
            return;
        }

        user.role = "admin";
        await user.save();

        console.log("Admin role assigned successfully!");
        console.log("Account:", user.email);

    } catch (error) {
        console.log("Error:", error.message);
    } finally {
        await mongoose.disconnect();
    }
}

makeAdmin();
