import { createStoreService,getMyStoreService,updateMyStoreService } from "../services/store.service.js";

export const createStoreController = async (req, res) => {
    try {
        const store = await createStoreService(req.user.id, req.body);

        return res.status(201).json({
            success: true,
            message: "Store created successfully",
            store
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

export const getMyStoreController = async (req, res) => {
    try {
        const store = await getMyStoreService(req.user.id);

        return res.status(200).json({
            success: true,
            message: "Store fetched successfully",
            store
        });

    } catch (error) {
        return res.status(404).json({
            success: false,
            message: error.message
        });
    }
};

export const updateMyStoreController = async (req, res) => {
    try {
        const store = await updateMyStoreService(req.user.id, req.body);

        return res.status(200).json({
            success: true,
            message: "Store updated successfully",
            store
        });

    } catch (error) {
        return res.status(404).json({
            success: false,
            message: error.message
        });
    }
};