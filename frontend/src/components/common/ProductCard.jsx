
import { Link } from "react-router-dom";

const ProductCard = ({ product }) => {
    const image = product.images?.[0];

    return (
        <div className="overflow-hidden rounded-xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">

            {/* Product Image */}
            <Link to={`/products/${product._id}`}>
                <div className="flex h-52 items-center justify-center bg-gray-100">

                    {image ? (
                        <img
                            src={image}
                            alt={product.name}
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        <span className="text-gray-400">
                            No image available
                        </span>
                    )}

                </div>
            </Link>

            {/* Product Details */}
            <div className="p-4">

                <h3 className="truncate text-lg font-semibold text-gray-800">
                    {product.name}
                </h3>

                <p className="mt-2 text-xl font-bold text-blue-600">
                    ₹{product.price}
                </p>

                <p className="mt-1 text-sm text-gray-500">
                    {product.stock > 0
                        ? `${product.stock} available`
                        : "Out of stock"}
                </p>

                <Link
                    to={`/products/${product._id}`}
                    className="mt-4 block rounded-lg bg-blue-600 py-2 text-center font-medium text-white transition hover:bg-blue-700"
                >
                    View Details
                </Link>

            </div>
        </div>
    );
};

export default ProductCard;
