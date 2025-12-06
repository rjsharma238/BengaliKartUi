import React from 'react';

const PrivacyPolicy = () => {
    return (
        <div className="bg-white py-12">
            <div className="container mx-auto px-4 lg:px-8 max-w-4xl">
                <h1 className="text-3xl font-bold text-gray-900 mb-6">Privacy Policy</h1>
                <div className="prose prose-lg max-w-none text-gray-700 space-y-4">
                    <p>We value your privacy and are committed to protecting your personal information. This Privacy Policy explains how we collect, use, and safeguard your information when you use our website [bengalikart.in].</p>

                    <h2 className="font-bold text-xl">Information We Collect</h2>
                    <p>We may collect the following information from you:</p>
                    <ul className="list-disc list-inside">
                        <li>Name, address, phone number, email address</li>
                        <li>Order and payment details</li>
                        <li>Browsing data (IP address, cookies, device information)</li>
                    </ul>

                    <h2 className="font-bold text-xl">How We Use Your Information</h2>
                    <p>We use your information for:</p>
                    <ul className="list-disc list-inside">
                        <li>Processing and delivering orders</li>
                        <li>Customer support and communication</li>
                        <li>Improving our website and services</li>
                        <li>Sending offers, discounts, and promotional updates</li>
                    </ul>

                    <h2 className="font-bold text-xl">Sharing of Information</h2>
                    <p>We do not sell or rent your personal information. However, we may share your information with:</p>
                    <ul className="list-disc list-inside">
                        <li>Delivery/courier partners</li>
                        <li>Payment gateway providers (Razorpay)</li>
                        <li>Government authorities if required by law</li>
                    </ul>

                    <h2 className="font-bold text-xl">Razorpay & Payment Security</h2>
                    <p>All online transactions on our website are processed through Razorpay Payment Gateway.</p>
                    <p>We do not store your card, UPI, or banking details on our servers.</p>
                    <p>Razorpay protects your payment data using PCI-DSS compliant security standards.</p>
                    <p>For more details, please refer to Razorpay’s Privacy Policy: <a href="https://razorpay.com/privacy/" target="_blank" rel="noopener noreferrer">https://razorpay.com/privacy/</a></p>

                    <h2 className="font-bold text-xl">Data Security</h2>
                    <p>We use SSL encryption, secure servers, and other necessary measures to keep your data safe.</p>

                    <h2 className="font-bold text-xl">Cookies Policy</h2>
                    <p>We may use cookies to improve your browsing experience. You can disable cookies in your browser settings if you prefer.</p>

                    <h2 className="font-bold text-xl">Third-Party Links</h2>
                    <p>Our website may contain links to external websites. We are not responsible for their privacy practices.</p>

                    <h2 className="font-bold text-xl">Your Rights</h2>
                    <p>You may request access, correction, or deletion of your personal data with us.</p>

                    <h2 className="font-bold text-xl">Changes</h2>
                    <p>We may update this Privacy Policy from time to time. Updates will be posted on this page and effective immediately.</p>

                    <h2 className="font-bold text-xl">Contact Us</h2>
                    <p>If you have any questions, contact us:</p>
                    <p>📧 Email: <a href="mailto:bengalikart@gmail.com">bengalikart@gmail.com</a><br />📞 Phone: <a href="tel:+919339183042">+91-9339183042</a><br />🏢 Address: Haroa pilkhana, North 24 pgs, 743425</p>
                </div>
            </div>
        </div>
    );
};

export default PrivacyPolicy;
