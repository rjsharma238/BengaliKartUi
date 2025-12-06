import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle, Truck, Home, Package, Star, CreditCard, ChevronLeft } from 'lucide-react';

// Dummy data for a single order - in a real app, you'd fetch this using the orderId
const dummyOrder = {
    id: 'ORD-2024-789123',
    date: 'October 26, 2024',
    status: 'Delivered',
    total: 3798,
    items: [
        {
            id: 'prod_1',
            name: 'Classic Cotton T-Shirt',
            thumbnail: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=150&h=150&fit=crop',
            price: 799,
            quantity: 1,
            size: 'M',
            color: 'Black',
        },
        {
            id: 'prod_3',
            name: 'Stylish Blue Sneakers',
            thumbnail: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=150&h=150&fit=crop',
            price: 2999,
            quantity: 1,
            size: 'UK 9',
            color: 'Royal Blue',
        },
    ],
    shippingAddress: {
        name: 'Rahul Sharma',
        address: '123, Park Street, Taltala',
        city: 'Kolkata',
        state: 'West Bengal',
        zip: '700016',
        phone: '+91 98765 43210',
    },
    paymentDetails: {
        method: 'Credit Card',
        last4: '4242',
    },
    priceSummary: {
        subtotal: 3798,
        discount: 0,
        shipping: 0,
        total: 3798,
    },
    trackingHistory: [
        { status: 'Ordered', date: 'Oct 22, 2024', icon: Package },
        { status: 'Shipped', date: 'Oct 23, 2024', icon: Truck },
        { status: 'Out for Delivery', date: 'Oct 26, 2024', icon: Home },
        { status: 'Delivered', date: 'Oct 26, 2024', icon: CheckCircle },
    ],
};

const OrderStatusTracker = ({ history, currentStatus }) => {
    const currentStatusIndex = history.findIndex(h => h.status === currentStatus);

    return (
        <div className="space-y-8">
            {history.map((event, index) => {
                const Icon = event.icon;
                const isCompleted = index <= currentStatusIndex;
                return (
                    <div key={index} className="flex gap-4">
                        <div className="flex flex-col items-center">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isCompleted ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'}`}>
                                <Icon className="h-5 w-5" />
                            </div>
                            {index < history.length - 1 && (
                                <div className={`w-0.5 flex-grow ${isCompleted ? 'bg-blue-600' : 'bg-gray-200'}`}></div>
                            )}
                        </div>
                        <div>
                            <h3 className={`font-bold ${isCompleted ? 'text-gray-800' : 'text-gray-500'}`}>{event.status}</h3>
                            <p className="text-sm text-gray-500">{event.date}</p>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

const OrderDetailPage = () => {
    const { orderId } = useParams();
    // In a real app, you would fetch the order details using the orderId
    const order = dummyOrder;

    if (!order) {
        return <div>Order not found.</div>;
    }

    return (
        <div className="bg-gray-50 min-h-screen">
            <div className="container mx-auto px-4 py-8 lg:py-12">
                <div className="max-w-7xl mx-auto">
                    {/* Header */}
                    <div className="mb-8">
                        <Link to="/orders" className="flex items-center gap-2 text-blue-600 font-bold hover:underline mb-4">
                            <ChevronLeft className="h-5 w-5" />
                            Back to My Orders
                        </Link>
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <div>
                                <h1 className="text-3xl lg:text-4xl font-black text-gray-900">Order Details</h1>
                                <p className="text-base text-gray-500 mt-2">
                                    Order ID: {order.id} | Placed on {order.date}
                                </p>
                            </div>
                            <span className="bg-green-100 text-green-800 text-sm font-bold px-4 py-2 rounded-full">
                                {order.status}
                            </span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12 items-start">
                        {/* Left Column: Items and Status */}
                        <div className="lg:col-span-2 space-y-8">
                            {/* Items in this order */}
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                                <h2 className="text-xl font-black text-gray-800 mb-6">Items in this order ({order.items.length})</h2>
                                <div className="space-y-6">
                                    {order.items.map(item => (
                                        <div key={item.id} className="flex gap-4">
                                            <img src={item.thumbnail} alt={item.name} className="w-24 h-24 rounded-lg object-cover" />
                                            <div className="flex-grow">
                                                <h3 className="font-bold text-gray-800">{item.name}</h3>
                                                <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                                                <p className="text-sm text-gray-500">Size: {item.size}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-bold text-gray-800">₹{item.price.toLocaleString()}</p>
                                                {order.status === 'Delivered' && (
                                                    <button className="mt-2 text-sm text-blue-600 font-bold hover:underline flex items-center gap-1">
                                                        <Star className="h-4 w-4" />
                                                        Write a Review
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Order Status Tracker */}
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                                <h2 className="text-xl font-black text-gray-800 mb-6">Order Status</h2>
                                <OrderStatusTracker history={order.trackingHistory} currentStatus={order.status} />
                            </div>
                        </div>

                        {/* Right Column: Address and Summary */}
                        <div className="lg:col-span-1 space-y-8 sticky top-24">
                            {/* Shipping Address */}
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                                <h2 className="text-xl font-black text-gray-800 mb-4">Shipping Address</h2>
                                <div className="space-y-1 text-gray-700">
                                    <p className="font-bold">{order.shippingAddress.name}</p>
                                    <p>{order.shippingAddress.address}</p>
                                    <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zip}</p>
                                    <p>Phone: {order.shippingAddress.phone}</p>
                                </div>
                            </div>

                            {/* Payment Summary */}
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                                <h2 className="text-xl font-black text-gray-800 mb-4">Payment Summary</h2>
                                <div className="space-y-3">
                                    <div className="flex justify-between text-gray-700">
                                        <span>Subtotal</span>
                                        <span>₹{order.priceSummary.subtotal.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between text-gray-700">
                                        <span>Shipping</span>
                                        <span className={order.priceSummary.shipping === 0 ? 'text-green-600' : ''}>
                                            {order.priceSummary.shipping === 0 ? 'FREE' : `₹${order.priceSummary.shipping}`}
                                        </span>
                                    </div>
                                    <div className="border-t my-2"></div>
                                    <div className="flex justify-between font-black text-lg text-gray-900">
                                        <span>Total Paid</span>
                                        <span>₹{order.priceSummary.total.toLocaleString()}</span>
                                    </div>
                                    <div className="flex items-center gap-2 pt-2 text-gray-600">
                                        <CreditCard className="h-5 w-5" />
                                        <span>Paid with Credit Card ending in {order.paymentDetails.last4}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OrderDetailPage;