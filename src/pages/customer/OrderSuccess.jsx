import React, { useEffect, useState } from 'react';
import { useLocation, Link, useSearchParams } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import { API_BASE_URL } from '../../utils/constants';
import { useAuth } from '../../context/AuthContext';

const OrderSuccessPage = () => {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { getToken } = useAuth();

  // Prefer state from navigation after checkout
  const stateOrder = (location.state && location.state.order) || null;

  const [order, setOrder] = useState(stateOrder);
  const [loading, setLoading] = useState(!stateOrder);
  const [error, setError] = useState('');

  useEffect(() => {
    // If we already have order from state, nothing to fetch
    if (stateOrder) return;

    const id = searchParams.get('id');
    if (!id) {
      setLoading(false);
      return;
    }

    const fetchOrder = async () => {
      setLoading(true);
      setError('');
      try {
        const token = getToken();
        if (!token) {
          setError('Please sign in to view your order details.');
          setLoading(false);
          return;
        }
        const res = await fetch(`${API_BASE_URL}/orders/${id}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.message || 'Failed to load order');
        }
        setOrder(data?.data || null);
      } catch (e) {
        setError(e.message || 'Failed to load order');
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [stateOrder, searchParams, getToken]);

  if (loading) {
    return (
      <div className="text-center py-20">
        <h1 className="text-2xl font-bold">Finalizing your order...</h1>
        <p className="text-gray-600 mt-2">Please wait while we retrieve your order details.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20">
        <h1 className="text-2xl font-bold text-red-600">Could not load your order</h1>
        <p className="text-gray-600 mt-2">{error}</p>
        <div className="mt-6 space-x-3">
          <Link to="/auth/login" className="inline-block bg-blue-600 text-white font-bold px-6 py-3 rounded-lg hover:bg-blue-700">
            Sign In
          </Link>
          <Link to="/my-orders" className="inline-block bg-gray-100 text-gray-800 font-bold px-6 py-3 rounded-lg hover:bg-gray-200">
            My Orders
          </Link>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-20">
        <h1 className="text-2xl font-bold">No order details found.</h1>
        <Link to="/my-orders" className="text-blue-600 hover:underline mt-4 inline-block">Go to My Orders</Link>
      </div>
    );
  }

  const trackingId = order.trackingId || order._id;
  const amount = Number(order.totalAmount || order?.paymentDetails?.amount || 0);

  return (
    <div className="bg-gray-50 min-h-screen flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full text-center border border-[#d3cbb3]">
        <CheckCircle className="text-green-500 w-16 h-16 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Order Placed Successfully!</h1>
        <p className="text-gray-600 mb-6">Thank you for your purchase. Your order is being processed.</p>

        <div className="bg-[#d3cbb3]/20 p-4 rounded-lg text-left space-y-2 border border-[#d3cbb3]">
          <p><strong>Order ID:</strong> {order._id}</p>
          <p><strong>Tracking ID:</strong> {trackingId}</p>
          <p><strong>Total:</strong> ₹{amount.toLocaleString()}</p>
          <p><strong>Status:</strong> {order.orderStatus || 'Pending'}</p>
        </div>

        <Link to="/my-orders" className="mt-8 inline-block w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-700 transition-colors">
          Track Your Order
        </Link>
      </div>
    </div>
  );
};

export default OrderSuccessPage;