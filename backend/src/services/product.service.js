
import Product from "../models/product.model.js";
import Seller from "../models/sellerSchema.js";
import Store from "../models/store.model.js";

// Create Product
export const createProductService = async (userId, productData) => {
    const seller = await Seller.findOne({
        userId,
        status: "APPROVED"
    });

    if (!seller) {
        throw new Error("Only approved sellers can create products");
    }

    const store = await Store.findOne({
        sellerId: seller._id
    });

    if (!store) {
        throw new Error("Store not found");
    }

    const product = await Product.create({
        name: productData.name,
        description: productData.description,
        price: productData.price,
        category: productData.category,
        images: productData.images,
        sellerId: seller._id,
        storeId: store._id,
        stock: productData.stock,
        SKU: productData.SKU
    });

    return product;
};


// Get All Marketplace Products
export const getAllProductsService = async (filters) => {
    const query = {
        isDeleted: { $ne: true }
    };

    if (filters.search) {
        query.name = {
            $regex: filters.search,
            $options: "i"
        };
    }

    if (filters.category) {
        query.category = filters.category;
    }

    if (filters.minPrice || filters.maxPrice) {
        query.price = {};

        if (filters.minPrice) {
            query.price.$gte = Number(filters.minPrice);
        }

        if (filters.maxPrice) {
            query.price.$lte = Number(filters.maxPrice);
        }
    }

    if (filters.available === "true") {
        query.stock = { $gt: 0 };
    } else if (filters.available === "false") {
        query.stock = 0;
    }

    const page = Math.max(1, Number(filters.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(filters.limit) || 10));
    const skip = (page - 1) * limit;

    let sort = {};

    if (filters.sort === "price_asc") {
        sort.price = 1;
    } else if (filters.sort === "price_desc") {
        sort.price = -1;
    } else {
        sort.createdAt = -1;
    }

    const products = await Product.find(query)
        .populate("category")
        .sort(sort)
        .skip(skip)
        .limit(limit);

    const totalProducts = await Product.countDocuments(query);

    return {
        products,
        pagination: {
            totalProducts,
            currentPage: page,
            totalPages: Math.ceil(totalProducts / limit),
            limit
        }
    };
};


// Get Products Belonging to Logged-in Seller
export const getMyProductsService = async (userId, filters = {}) => {
    const seller = await Seller.findOne({
        userId,
        status: "APPROVED"
    });

    if (!seller) {
        throw new Error("Approved seller not found");
    }

    const query = {
        sellerId: seller._id,
        isDeleted: { $ne: true }
    };

    if (filters.search) {
        query.name = {
            $regex: filters.search,
            $options: "i"
        };
    }

    if (filters.category) {
        query.category = filters.category;
    }

    if (filters.status) {
        query.status = filters.status;
    }

    const page = Math.max(1, Number(filters.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(filters.limit) || 10));
    const skip = (page - 1) * limit;

    const products = await Product.find(query)
        .populate("category")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

    const totalProducts = await Product.countDocuments(query);

    return {
        products,
        pagination: {
            totalProducts,
            currentPage: page,
            totalPages: Math.ceil(totalProducts / limit),
            limit
        }
    };
};


// Get Product By ID
export const getProductByIdService = async (productId) => {
    const product = await Product.findOne({
        _id: productId,
        isDeleted: { $ne: true }
    }).populate("category");

    if (!product) {
        throw new Error("Product not found");
    }

    return product;
};


// Update Product
export const updateProductService = async (userId, productId, productData) => {
    const seller = await Seller.findOne({
        userId,
        status: "APPROVED"
    });

    if (!seller) {
        throw new Error("Approved seller not found");
    }

    const product = await Product.findOne({
        _id: productId,
        isDeleted: { $ne: true }
    });

    if (!product) {
        throw new Error("Product not found");
    }

    if (product.sellerId.toString() !== seller._id.toString()) {
        throw new Error("You are not authorized to update this product");
    }

    return await Product.findByIdAndUpdate(
        productId,
        {
            name: productData.name,
            description: productData.description,
            price: productData.price,
            category: productData.category,
            images: productData.images,
            stock: productData.stock,
            SKU: productData.SKU
        },
        { returnDocument: "after", runValidators: true }
    );
};


// Delete Product
export const deleteProductService = async (userId, productId) => {
    const seller = await Seller.findOne({
        userId,
        status: "APPROVED"
    });

    if (!seller) {
        throw new Error("Approved seller not found");
    }

    const product = await Product.findOne({
        _id: productId,
        isDeleted: { $ne: true }
    });

    if (!product) {
        throw new Error("Product not found");
    }

    if (product.sellerId.toString() !== seller._id.toString()) {
        throw new Error("You are not authorized to delete this product");
    }

    await Product.findByIdAndDelete(productId);

    return product;
};


// Update Product Stock
export const updateProductStockService = async (userId, productId, stock) => {
    const seller = await Seller.findOne({
        userId,
        status: "APPROVED"
    });

    if (!seller) {
        throw new Error("Approved seller not found");
    }

    const product = await Product.findOne({
        _id: productId,
        isDeleted: { $ne: true }
    });

    if (!product) {
        throw new Error("Product not found");
    }

    if (product.sellerId.toString() !== seller._id.toString()) {
        throw new Error("You are not authorized to update this product");
    }

    return await Product.findByIdAndUpdate(
        productId,
        { stock },
        { returnDocument: "after", runValidators: true }
    );
};


// Update Product Status
export const updateProductStatusService = async (userId, productId, status) => {
    const seller = await Seller.findOne({
        userId,
        status: "APPROVED"
    });

    if (!seller) {
        throw new Error("Approved seller not found");
    }

    const product = await Product.findOne({
        _id: productId,
        isDeleted: { $ne: true }
    });

    if (!product) {
        throw new Error("Product not found");
    }

    if (product.sellerId.toString() !== seller._id.toString()) {
        throw new Error("You are not authorized to update this product");
    }

    product.status = status;
    await product.save();

    return product;
};


// Get Featured Products
export const getFeaturedProductsService = async () => {
    const products = await Product.find({
        isFeatured: true,
        status: "ACTIVE",
        isDeleted: { $ne: true },
        stock: { $gt: 0 }
    })
        .populate("category")
        .populate("sellerId")
        .sort({ createdAt: -1 })
        .limit(8);

    return products;
};
// Get Seller Product By ID
export const getSellerProductByIdService = async (productId, userId) => {
    const seller = await Seller.findOne({
        userId,
        status: "APPROVED"
    });

    if (!seller) {
        throw new Error("Approved seller not found");
    }

    const product = await Product.findOne({
        _id: productId,
        sellerId: seller._id,
        isDeleted: { $ne: true }
    }).populate("category");

    if (!product) {
        throw new Error("Product not found");
    }

    return product;
};