import Seller from "../models/sellerSchema.js";

export const applyasSeller = async (userId, sellerData) => {

    const existingSeller = await Seller.findOne({ userId });

    if (existingSeller) {
        throw new Error("User has already applied as a seller");
    }

    const newSeller = await Seller.create({
        userId,
        businessName: sellerData.businessName,
        businessAddress: sellerData.businessAddress,
        businessEmail: sellerData.businessEmail,
        documents: sellerData.documents,
        status: "PENDING"
    });

    return newSeller;
};
export const getSellerApplication = async (userId) => {

    const seller = await Seller.findOne({ userId });

    if (!seller) {
        throw new Error("Seller application not found");
    }

    return seller;
};
export const getPendingSellers = async () => {

    const sellers = await Seller.find({ status: "PENDING" });

    return sellers;
};
import User from "../models/userSchema.js";

export const approveSellerService = async (sellerId) => {

    const seller = await Seller.findById(sellerId);

    if (!seller) {
        throw new Error("Seller application not found");
    }

    if (seller.status !== "PENDING") {
        throw new Error("Seller application is already processed");
    }

    seller.status = "APPROVED";
    await seller.save();

    await User.findByIdAndUpdate(seller.userId, {
        role: "SELLER"
    });

    return seller;
};
export const rejectSellerService = async (sellerId) => {

    const seller = await Seller.findById(sellerId);

    if (!seller) {
        throw new Error("Seller application not found");
    }

    if (seller.status !== "PENDING") {
        throw new Error("Seller application is already processed");
    }

    seller.status = "REJECTED";
    await seller.save();

    return seller;
};