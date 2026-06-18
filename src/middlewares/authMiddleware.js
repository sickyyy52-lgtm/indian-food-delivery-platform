const jwt = require("jsonwebtoken");
const { findUserById } = require("../models/userModel");

const JWT_SECRET = process.env.JWT_SECRET || "dev_secret";

exports.protect = async(req, res, next) => {
    try {
        const token = req.cookies.authToken;

        if (!token) {
            return res.status(401).json({
                status: "fail",
                message: "Not logged in",
            });
        }

        let decoded;
        try {
            decoded = jwt.verify(token, JWT_SECRET);
        } catch (err) {
            return res.status(401).json({
                status: "fail",
                message: "Invalid or expired token",
            });
        }

        const user = await findUserById(decoded.id);

        if (!user) {
            return res.status(401).json({
                status: "fail",
                message: "User no longer exists",
            });
        }

        req.user = {
            id: user.id,
            role: user.role ? String(user.role).toLowerCase() : "user",
        };

        next();
    } catch (err) {
        console.error("Auth middleware error:", err);
        res.status(500).json({
            status: "error",
            message: "Server error",
        });
    }
};