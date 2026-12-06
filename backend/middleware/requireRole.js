const User = require("../models/user");

const requireRole = (...allowedRoles) => {
    return async (req, res, next) => {
        try {
            if (!req.user?.userId) {
                return res.status(401).json({
                    message: "Login required"
                });
            }

            const user = await User.findById(req.user.userId);

            if (!user) {
                return res.status(401).json({
                    message: "User not found"
                });
            }

            if (!allowedRoles.includes(user.role)) {
                return res.status(403).json({
                    message: "Access denied"
                });
            }

            req.user.role = user.role;
            next();

        } catch (error) {
            console.error("Authorization error:", error.message);

            res.status(500).json({
                message: "Authorization failed"
            });
        }
    };
};

module.exports = requireRole;