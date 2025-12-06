import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { API_BASE_URL } from '../../utils/constants';
import { ArrowLeft, Package } from 'lucide-react';
import { resolveImageUrl } from '../../utils/helpers';

const OrderDetailPage = () => {
    const { orderId } = useParams();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const { getToken } = useAuth();

    const fetchOrder = useCallback(async () => {
        setLoading(true);
        try {
            const token = getToken();
            const res = await fetch(`${API_BASE_URL}/orders/${orderId}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (res.ok) {
                setOrder(data.data);
            } else {
                throw new Error(data.message || 'Failed to fetch order');
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }, [orderId, getToken]);

    useEffect(() => {
        fetchOrder();
    }, [fetchOrder]);

    const downloadInvoice = async () => {
        try {
            const token = getToken();
            const res = await fetch(`${API_BASE_URL}/orders/${order._id}/invoice`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: 'application/pdf',
                },
            });
            if (!res.ok) {
                const txt = await res.text();
                throw new Error(txt || 'Failed to download invoice');
            }
            const blob = await res.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `invoice-${order.trackingId || order._id}.pdf`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);
        } catch (e) {
            alert(e.message || 'Could not download invoice');
        }
    };

    if (loading) return <div className="text-center py-10">Loading order details...</div>;
    if (!order) return <div className="text-center py-10">Order not found.</div>;

    return (
        <div className="bg-gray-50 min-h-screen py-8">
            <div className="container mx-auto px-4">
                <Link to="/my-orders" className="inline-flex items-center gap-2 text-blue-600 hover:underline mb-6">
                    <ArrowLeft size={16} /> Back to My Orders
                </Link>

                <div className="bg-white p-6 rounded-lg shadow-md mb-6 border border-[#d3cbb3]">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-bold mb-2">Order Details</h1>
                            <p className="text-gray-600">
                                Tracking ID: <span className="font-mono text-black">{order.trackingId}</span>
                            </p>
                            <p className="text-gray-600">
                                Status: <span className="font-bold text-blue-600">{order.orderStatus}</span>
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={downloadInvoice}
                            className="inline-flex items-center justify-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg"
                        >
                            Download Invoice
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Tracking History */}
                    <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-md">
                        <h2 className="text-xl font-bold mb-4">Tracking History</h2>
                        <div className="relative pl-4 border-l-2 border-gray-200">
                            {order.trackingHistory.slice().reverse().map((history, index) => (
                                <div key={index} className="mb-6 relative">
                                    <div className="absolute -left-[23px] top-1 w-4 h-4 bg-blue-500 rounded-full border-4 border-white"></div>
                                    <p className="font-bold text-gray-800">{history.status}</p>
                                    {history.location && <p className="text-sm text-gray-600">{history.location}</p>}
                                    {history.notes && <p className="text-sm text-gray-500 italic">"{history.notes}"</p>}
                                    <p className="text-xs text-gray-400 mt-1">{new Date(history.timestamp).toLocaleString()}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Order Summary */}
                    <div className="bg-white p-6 rounded-lg shadow-md">
                        <h2 className="text-xl font-bold mb-4">Order Summary</h2>
                        <div className="space-y-4">
                            {order.items.map(item => (
                                <div key={item.product} className="flex items-center gap-4">
                                    <img
                                        src={resolveImageUrl(item.image) || 'https://via.placeholder.com/64'}
                                        alt={item.name}
                                        className="w-16 h-16 rounded-md object-cover"
                                    />
                                    <div className="min-w-0 flex-1">
                                        <p className="font-semibold truncate">{item.name}</p>
                                        <div className="mt-1 text-xs text-gray-600 flex flex-wrap items-center gap-2">
                                            {item.variantSize && <span className="px-2 py-0.5 border rounded-full">Size: {item.variantSize}</span>}
                                            {item.variantColour && (
                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 border rounded-full">
                                                    <span className="w-3 h-3 rounded-full border" style={{ background: item.variantColour }} />
                                                    {item.variantColour}
                                                </span>
                                            )}
                                            {Array.isArray(item.comboColours) && item.comboColours.length > 0 && (
                                                <span className="inline-flex items-center gap-1">
                                                    <span className="text-gray-500">Combo:</span>
                                                    {item.comboColours.slice(0,4).map((c,i)=>(
                                                        <span key={i} className="w-3.5 h-3.5 rounded-full border" style={{ background: c }} />
                                                    ))}
                                                </span>
                                            )}
                                            <span className="text-gray-500">Qty: {item.quantity}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="border-t mt-4 pt-4">
                            <p className="flex justify-between"><span>Subtotal</span> <span>₹{order.totalAmount.toLocaleString()}</span></p>
                            <p className="flex justify-between font-bold text-lg mt-2"><span>Total</span> <span>₹{order.totalAmount.toLocaleString()}</span></p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OrderDetailPage;