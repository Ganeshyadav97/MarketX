import Seller from "../models/sellerSchema.js";
import Store from "../models/store.model.js";

export const createStoreService = async (userId, storeData) => {

    const seller = await Seller.findOne({
        userId,
        status: "APPROVED"
    });

    if (!seller) {
        throw new Error("Only approved sellers can create a store");
    }

    const store = await Store.create({
        sellerId: seller._id,
        storeName: storeData.storeName,
        description: storeData.description,
        logo: storeData.logo,
        address: storeData.address
    });

    return store;
};
export const getMyStoreService = async (userId) => {

    const seller = await Seller.findOne({
        userId,
        status: "APPROVED"
    });

    if (!seller) {
        throw new Error("Approved seller not found");
    }

    const store = await Store.findOne({
        sellerId: seller._id
    });

    if (!store) {
        throw new Error("Store not found");
    }

    return store;
};
export const updateMyStoreService = async (userId, storeData) => {

    const seller = await Seller.findOne({
        userId,
        status: "APPROVED"
    });

    if (!seller) {
        throw new Error("Approved seller not found");
    }

    const store = await Store.findOneAndUpdate(
        { sellerId: seller._id },
        {
            storeName: storeData.storeName,
            description: storeData.description,
            logo: storeData.logo,
            address: storeData.address
        },
        { new: true, runValidators: true }
    );

    if (!store) {
        throw new Error("Store not found");
    }

    return store;
};
