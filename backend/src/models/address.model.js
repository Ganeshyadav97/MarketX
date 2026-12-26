
import mongoose from "mongoose";

const addressSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        fullName: {
            type: String,
            required: true,
            trim: true
        },

        phone: {
            type: String,
            required: true,
            trim: true
        },

        addressLine: {
            type: String,
            required: true,
            trim: true
        },

        city: {
            type: String,
            required: true,
            trim: true
        },

        state: {
            type: String,
            required: true,
            trim: true
        },

        postalCode: {
            type: String,
            required: true,
            trim: true
        },

        country: {
            type: String,
            required: true,
            default: "India"
        },

        addressType: {
            type: String,
            enum: ["HOME", "OFFICE", "OTHER"],
            default: "HOME"
        },

        isDefault: {
            type: Boolean,
            default: false
        }
    },
    { timestamps: true }
);

const Address = mongoose.model("Address", addressSchema);

export default Address;
