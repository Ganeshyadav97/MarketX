import Category from "../models/categorySchema.js";

export const createCategoryService = async (categoryData) => {
    const existingCategory = await Category.findOne({
        name: categoryData.name
    });

    if (existingCategory) {
        throw new Error("Category already exists");
    }

    return await Category.create(categoryData);
};

export const getAllCategoriesService = async () => {
    return await Category.find();
};

export const getCategoryByIdService = async (id) => {
    const category = await Category.findById(id);

    if (!category) {
        throw new Error("Category not found");
    }

    return category;
};

export const updateCategoryService = async (id, categoryData) => {
    const category = await Category.findByIdAndUpdate(
        id,
        categoryData,
        { returnDocument: "after", runValidators: true }
    );

    if (!category) {
        throw new Error("Category not found");
    }

    return category;
};

export const deleteCategoryService = async (id) => {
    const category = await Category.findByIdAndDelete(id);

    if (!category) {
        throw new Error("Category not found");
    }

    return category;
};