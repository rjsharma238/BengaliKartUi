import React from 'react';
import { Link } from 'react-router-dom';

const Section = ({ id, title, children }) => (
  <section id={id} className="mb-10 scroll-mt-24">
    <h2 className="text-2xl font-bold text-gray-900 mb-3">{title}</h2>
    <div className="prose max-w-none text-gray-700">{children}</div>
  </section>
);

export default function Help() {
  return (
    <div className="bg-white py-10">
      <div className="container mx-auto px-4 lg:px-8 max-w-4xl">
        <div className="mb-6">
          <h1 className="text-3xl font-extrabold text-gray-900">Help & Support</h1>
          <p className="text-gray-600 mt-1">
            Find answers to common questions, delivery timelines, returns, and more.
          </p>
          <div className="mt-4 flex flex-wrap gap-2 text-sm">
            <a href="#faq" className="px-3 py-1 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-800">FAQ</a>
            <a href="#returns" className="px-3 py-1 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-800">Returns & Exchanges</a>
            <a href="#shipping" className="px-3 py-1 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-800">Shipping Information</a>
            <a href="#track-order" className="px-3 py-1 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-800">Track Your Order</a>
            <a href="#contact" className="px-3 py-1 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-800">Contact Us</a>
            <a href="#about" className="px-3 py-1 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-800">About Us</a>
          </div>
        </div>

        <Section id="faq" title="FAQs">
          <ul className="list-disc pl-5 space-y-2">
            <li><strong>How do I place an order?</strong> Browse products, add to cart, and complete checkout securely.</li>
            <li><strong>What payment methods do you accept?</strong> We support Razorpay (cards, UPI, net-banking). We do not store card details.</li>
            <li><strong>Can I cancel an order?</strong> Orders can be cancelled within 24 hours if they haven’t shipped yet.</li>
          </ul>
        </Section>

        <Section id="returns" title="Returns & Exchanges">
          <p>
            You can request a return or replacement within 7 days of delivery for unused items in original packaging.
            For detailed policy, see&nbsp;
            <Link to="/refund-policy" className="text-blue-600 hover:text-blue-700 font-semibold">Refund & Cancellation</Link>.
          </p>
        </Section>

        <Section id="shipping" title="Shipping Information">
          <ul className="list-disc pl-5 space-y-2">
            <li>Orders usually dispatch in 1–2 business days.</li>
            <li>Delivery times depend on your location (typically 3–7 business days).</li>
            <li>Free shipping on orders over ₹999; otherwise a nominal shipping fee applies.</li>
          </ul>
        </Section>

        <Section id="track-order" title="Track Your Order">
          <p>
            You can track your order status anytime from&nbsp;
            <Link to="/my-orders" className="text-blue-600 hover:text-blue-700 font-semibold">My Orders</Link>.
          </p>
          <p className="mt-2 text-sm text-gray-600">
            We also notify you via email/SMS whenever the status changes (Processing, Shipped, Delivered).
          </p>
        </Section>

        <Section id="contact" title="Contact Us">
          <p>
            We’re here to help. Reach us at:
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Email: <a href="mailto:bengalikart@gmail.com" className="text-blue-600 hover:text-blue-700">bengalikart@gmail.com</a></li>
            <li>Phone: <a href="tel:+919339183042" className="text-blue-600 hover:text-blue-700">+91 9339183042</a></li>
            <li>Address: Haroa pilkhana, North 24 pgs, 743425</li>
          </ul>
        </Section>

        <Section id="about" title="About BengaliKart">
          <p>
            BengaliKart is a lifestyle and fashion-driven online store celebrating creativity and modern Indian culture.
            We follow a direct-to-consumer approach to deliver quality at pocket-friendly prices.
          </p>
          <p className="mt-2">
            Learn more in&nbsp;
            <Link to="/privacy-policy" className="text-blue-600 hover:text-blue-700 font-semibold">Privacy Policy</Link>
            &nbsp;and&nbsp;
            <Link to="/terms-and-conditions" className="text-blue-600 hover:text-blue-700 font-semibold">Terms & Conditions</Link>.
          </p>
        </Section>
      </div>
    </div>
  );
}