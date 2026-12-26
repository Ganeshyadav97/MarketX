
const validateRegister = (req, res, next) => {
    const { firstName, lastName, email, password} = req.body;
    // Check first name
    if (!firstName || firstName.trim() === "") {
        return res.status(400).json({
            success: false,
            message: "First name is required"
        });
    }

    // Check last name
    if (!lastName || lastName.trim() === "") {
        return res.status(400).json({
            success: false,
            message: "Last name is required"
        });
    }
    // Check email
    if (!email || !email.includes("@")) {
        return res.status(400).json({
            success: false,
            message: "Valid email is required"
        });
    }
    // Check password
    if (!password || password.length < 8) {
        return res.status(400).json({
            success: false,
            message: "Password must contain at least 8 characters"
        });
    }
    // All validations passed
    next();
};
const validateLogin = (req, res, next) => {
    const { email, password } = req.body;

    // Check email
    if (!email || typeof email !== "string" || !email.trim()) {
        return res.status(400).json({
            success: false,
            message: "Email is required"
        });
    }

    // Check email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
        return res.status(400).json({
            success: false,
            message: "Valid email is required"
        });
    }

    // Check password
    if (!password || typeof password !== "string" || !password.trim()) {
        return res.status(400).json({
            success: false,
            message: "Password is required"
        });
    }

    next();
};

export default {validateLogin,validateRegister};
