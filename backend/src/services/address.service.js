
import Address from "../models/address.model.js";

// Create address
export const createAddressService = async (userId, addressData) => {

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
    } = addressData;

    // Check whether this is the customer's first address
    const existingAddress = await Address.findOne({ userId });

    const address = await Address.create({
        userId,
        fullName,
        phone,
        addressLine,
        city,
        state,
        postalCode,
        country,
        addressType,
        isDefault: isDefault || !existingAddress
    });

    return address;
};


// Get all addresses of a customer
export const getAddressesService = async (userId) => {

    const addresses = await Address.find({ userId })
        .sort({ isDefault: -1, createdAt: -1 });

    return addresses;
};

import mongoose from "mongoose";

// Update address
export const updateAddressService = async (userId, addressId, data) => {
    if (!mongoose.isValidObjectId(addressId)) {
        throw new Error("Invalid address ID");
    }

    const address = await Address.findOneAndUpdate(
        { _id: addressId, userId },
        { $set: data },
        { returnDocument: "after", runValidators: true }
    );

    if (!address) {
        throw new Error("Address not found");
    }

    return address;
};


// Set default address
export const setDefaultAddressService = async (userId, addressId) => {
    if (!mongoose.isValidObjectId(addressId)) {
        throw new Error("Invalid address ID");
    }

    const address = await Address.findOne({ _id: addressId, userId });

    if (!address) {
        throw new Error("Address not found");
    }

    await Address.updateMany(
        { userId },
        { $set: { isDefault: false } }
    );

    address.isDefault = true;
    await address.save();

    return address;
};


// Delete address
export const deleteAddressService = async (userId, addressId) => {
    if (!mongoose.isValidObjectId(addressId)) {
        throw new Error("Invalid address ID");
    }

    const address = await Address.findOneAndDelete({
        _id: addressId,
        userId
    });

    if (!address) {
        throw new Error("Address not found");
    }

    // If the deleted address was default,
    // select the most recently created remaining address.
    if (address.isDefault) {
        const nextAddress = await Address.findOne({ userId })
            .sort({ createdAt: -1 });

        if (nextAddress) {
            nextAddress.isDefault = true;
            await nextAddress.save();
        }
    }

    return address;
};
