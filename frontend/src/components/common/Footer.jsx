
import { Link } from "react-router-dom";

const Footer = () => {
    return (
        <footer className="bg-gray-900 text-gray-300">
            <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-4">

                {/* Brand */}
                <div>
                    <h2 className="mb-4 text-2xl font-bold text-white">
                        MarketX
                    </h2>
                    <p className="text-sm leading-6 text-gray-400">
                        Your one-stop marketplace for quality products
                        at great prices. Shop smarter with MarketX.
                    </p>
                </div>

                {/* Quick Links */}
                <div>
                    <h3 className="mb-4 font-semibold text-white">
                        Quick Links
                    </h3>
                    <ul className="space-y-3 text-sm">
                        <li><Link to="/" className="hover:text-white">Home</Link></li>
                        <li><Link to="/products" className="hover:text-white">Products</Link></li>
                        <li><Link to="/cart" className="hover:text-white">Cart</Link></li>
                        <li><Link to="/wishlist" className="hover:text-white">Wishlist</Link></li>
                    </ul>
                </div>

                {/* Customer Support */}
                <div>
                    <h3 className="mb-4 font-semibold text-white">
                        Customer Support
                    </h3>
                    <ul className="space-y-3 text-sm">
                        <li><a href="#" className="hover:text-white">Contact Us</a></li>
                        <li><a href="#" className="hover:text-white">FAQs</a></li>
                        <li><a href="#" className="hover:text-white">Privacy Policy</a></li>
                        <li><a href="#" className="hover:text-white">Terms & Conditions</a></li>
                    </ul>
                </div>

                {/* Contact */}
                <div>
                    <h3 className="mb-4 font-semibold text-white">
                        Get in Touch
                    </h3>
                    <p className="mb-3 text-sm">
                        Email: support@marketx.com
                    </p>
                    <p className="text-sm">
                        Location: India
                    </p>
                </div>
            </div>

            {/* Copyright */}
            <div className="border-t border-gray-700 py-5 text-center text-sm text-gray-400">
                © {new Date().getFullYear()} MarketX. All rights reserved.
            </div>
        </footer>
    );
};

export default Footer;
