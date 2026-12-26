
export const validateAddress = (req, res, next) => {
    const {
        fullName,
        phone,
        addressLine,
        city,
        state,
        postalCode,
        country,
        addressType
    } = req.body;

    if (
        !fullName ||
        !phone ||
        !addressLine ||
        !city ||
        !state ||
        !postalCode
    ) {
        return res.status(400).json({
            success: false,
            message: "All required address fields must be provided"
        });
    }

    if (!/^[0-9]{10}$/.test(phone)) {
        return res.status(400).json({
            success: false,
            message: "Phone number must contain exactly 10 digits"
        });
    }

    if (!/^[0-9]{6}$/.test(postalCode)) {
        return res.status(400).json({
            success: false,
            message: "Postal code must contain exactly 6 digits"
        });
    }

    if (
        addressType &&
        !["HOME", "OFFICE", "OTHER"].includes(addressType)
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid address type"
        });
    }

    next();
};

export const validateUpdateAddress = (req, res, next) => {
    const {
        fullName,
        phone,
        addressLine,
        city,
        state,
        postalCode,
        country,
        addressType,
        isDefault
    } = req.body;

    const allowedFields = [
        "fullName",
        "phone",
        "addressLine",
        "city",
        "state",
        "postalCode",
        "country",
        "addressType",
        "isDefault"
    ];

    const providedFields = Object.keys(req.body);

    if (providedFields.length === 0) {
        return res.status(400).json({
            success: false,
            message: "At least one field must be provided"
        });
    }

    const invalidFields = providedFields.filter(
        field => !allowedFields.includes(field)
    );

    if (invalidFields.length > 0) {
        return res.status(400).json({
            success: false,
            message: "Invalid fields provided"
        });
    }

    if (phone && !/^[0-9]{10}$/.test(phone)) {
        return res.status(400).json({
            success: false,
            message: "Phone number must contain exactly 10 digits"
        });
    }

    if (postalCode && !/^[0-9]{6}$/.test(postalCode)) {
        return res.status(400).json({
            success: false,
            message: "Postal code must contain exactly 6 digits"
        });
    }

    if (
        addressType &&
        !["HOME", "OFFICE", "OTHER"].includes(addressType)
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid address type"
        });
    }

    if (isDefault !== undefined && typeof isDefault !== "boolean") {
        return res.status(400).json({
            success: false,
            message: "isDefault must be a boolean"
        });
    }

    next();
};

