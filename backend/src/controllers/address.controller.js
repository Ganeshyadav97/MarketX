
import {createAddressService,getAddressesService,updateAddressService,setDefaultAddressService,
    deleteAddressService
} from "../services/address.service.js";

// Create address
export const createAddressController = async (req, res) => {
    try {
        const address = await createAddressService(
            req.user.id,
            req.body
        );

        return res.status(201).json({
            success: true,
            message: "Address created successfully",
            data: address
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// Get all addresses
export const getAddressesController = async (req, res) => {
    try {
        const addresses = await getAddressesService(req.user.id);

        return res.status(200).json({
            success: true,
            data: addresses
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
export const updateAddressController = async (req, res) => {
    try {
        const address = await updateAddressService(
            req.user.id,
            req.params.addressId,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Address updated successfully",
            data: address
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};
export const setDefaultAddressController = async (req, res) => {
    try {
        const address = await setDefaultAddressService(
            req.user.id,
            req.params.addressId
        );

        return res.status(200).json({
            success: true,
            message: "Default address updated successfully",
            data: address
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};
export const deleteAddressController = async (req, res) => {
    try {
        await deleteAddressService(
            req.user.id,
            req.params.addressId
        );

        return res.status(200).json({
            success: true,
            message: "Address deleted successfully"
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};