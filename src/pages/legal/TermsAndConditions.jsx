import React from 'react';

const TermsAndConditions = () => {
    return (
        <div className="bg-white py-12">
            <div className="container mx-auto px-4 lg:px-8 max-w-4xl">
                <h1 className="text-3xl font-bold text-gray-900 mb-6">Terms and Conditions</h1>
                <div className="prose prose-lg max-w-none text-gray-700 space-y-4">
                    <p>By using our website [bengalikart.in], you agree to the following Terms & Conditions:</p>

                    <h2 className="font-bold text-xl">General</h2>
                    <p>These terms govern the use of our website, products, and services.</p>
                    <p>We reserve the right to update or change these terms at any time.</p>

                    <h2 className="font-bold text-xl">Products & Services</h2>
                    <p>We strive to provide accurate product descriptions, but errors may occur.</p>
                    <p>Prices are subject to change without prior notice.</p>
                    <p>Orders may be canceled if the product is unavailable or due to unforeseen circumstances.</p>

                    <h2 className="font-bold text-xl">Payments</h2>
                    <p>All payments are processed securely via Razorpay Payment Gateway.</p>
                    <p>We do not store your payment details.</p>

                    <h2 className="font-bold text-xl">Shipping & Delivery</h2>
                    <p>We aim to deliver orders within the estimated time. However, delays may occur due to logistics or external factors.</p>
                    <p>Customers must provide accurate delivery details.</p>

                    <h2 className="font-bold text-xl">User Responsibilities</h2>
                    <p>You must provide accurate information during registration/checkout.</p>
                    <p>You agree not to misuse the website for any unlawful activity.</p>

                    <h2 className="font-bold text-xl">Limitation of Liability</h2>
                    <p>We are not liable for any indirect or consequential damages arising from use of our website.</p>

                    <h2 className="font-bold text-xl">Governing Law</h2>
                    <p>These terms shall be governed by and interpreted in accordance with Indian law.</p>
                </div>
            </div>
        </div>
    );
};

export default TermsAndConditions;