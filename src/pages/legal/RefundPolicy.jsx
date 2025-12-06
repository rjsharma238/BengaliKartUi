import React from 'react';

const RefundPolicy = () => {
    return (
        <div className="bg-white py-12">
            <div className="container mx-auto px-4 lg:px-8 max-w-4xl">
                <h1 className="text-3xl font-bold text-gray-900 mb-6">Refund & Cancellation Policy</h1>
                <div className="prose prose-lg max-w-none text-gray-700 space-y-4">
                    <p>We want you to have a smooth shopping experience with us. Please read our refund and cancellation policy below:</p>

                    <h2 className="font-bold text-xl">Order Cancellation</h2>
                    <p>Orders can be canceled within 24 hours of placing the order, provided the order has not been shipped.</p>
                    <p>Once shipped, cancellation is not possible.</p>

                    <h2 className="font-bold text-xl">Refunds</h2>
                    <p>If your order is eligible for a refund, it will be processed to your original payment method within 7–10 business days.</p>
                    <p>Refunds are applicable only in cases of defective/damaged products or wrong delivery.</p>

                    <h2 className="font-bold text-xl">Returns & Replacements</h2>
                    <p>Products can be returned within 7 days of delivery, if they are unused and in original packaging.</p>
                    <p>Replacement will be provided in case of damaged or defective products.</p>

                    <h2 className="font-bold text-xl">Non-Refundable Items</h2>
                    <p>Certain items like customized products, digital goods, or clearance items may not be eligible for refund/return.</p>

                    <h2 className="font-bold text-xl">Contact for Refund/Return</h2>
                    <p>For cancellations, returns, or refund requests, please contact:</p>
                    <p>📧 Email: <a href="mailto:bengalikart@gmail.com">bengalikart@gmail.com</a><br />📞 Phone: <a href="tel:+919339183042">+91 9339183042</a></p>
                </div>
            </div>
        </div>
    );
};

export default RefundPolicy;