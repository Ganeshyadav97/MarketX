import { applyasSeller } from "../services/seller.service.js";
import { approveSellerService,rejectSellerService,getSellerApplication,getPendingSellers } from "../services/seller.service.js";
import { } from "../services/seller.service.js";
export const applyAsSellerController=async(req,res)=>{
    try{
        const userId=req.user.id;
        const sellerData=req.body;
        const newSeller=await applyasSeller(userId,sellerData);
        return res.status(201).json({
            sucess:true,
            message:"Seller application submitted sucessfully",
            newSeller
        })
    }
    catch(error){
        return res.status(400).json({
            sucess:false,
            message:error.message
        })
    }
}


export const getSellerApplicationController = async (req, res) => {
    try {
        const seller = await getSellerApplication(req.user.id);

        return res.status(200).json({
            success: true,
            message: "Seller application fetched successfully",
            seller
        });

    } catch (error) {
        return res.status(404).json({
            success: false,
            message: error.message
        });
    }
};


export const getPendingSellersController = async (req, res) => {
    try {
        const sellers = await getPendingSellers();

        return res.status(200).json({
            success: true,
            message: "Pending seller applications fetched successfully",
            count: sellers.length,
            sellers
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


export const approveSellerController = async (req, res) => {
    try {
        const seller = await approveSellerService(req.params.id);

        return res.status(200).json({
            success: true,
            message: "Seller approved successfully",
            seller
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};
export const rejectSellerController = async (req, res) => {
    try {
        const seller = await rejectSellerService(req.params.id);

        return res.status(200).json({
            success: true,
            message: "Seller application rejected successfully",
            seller
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};