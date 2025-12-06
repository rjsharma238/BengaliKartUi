import React, { useEffect, useState } from 'react';
import { Package, ChevronRight, FileText } from 'lucide-react';
import { API_BASE_URL } from '../../utils/constants';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import { resolveImageUrl } from '../../utils/helpers';

const getStatusChipClass = (status) => {
  switch (String(status || '').toLowerCase()) {
    case 'delivered':
      return 'bg-green-100 text-green-800';
    case 'shipped':
      return 'bg-blue-100 text-blue-800';
    case 'cancelled':
      return 'bg-red-100 text-red-800';
    case 'processing':
      return 'bg-yellow-100 text-yellow-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

// Payment chip color class
const getPaymentChipClass = (status) => {
  switch (String(status || '').toLowerCase()) {
    case 'paid':
    case 'success':
      return 'bg-green-100 text-green-800';
    case 'pending':
      return 'bg-yellow-100 text-yellow-800';
    case 'failed':
      return 'bg-red-100 text-red-800';
    case 'refunded':
      return 'bg-purple-100 text-purple-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const Orders = () => {
  const { getToken } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      setErr('');
      try {
        const token = getToken();
        if (!token) {
          setErr('Please sign in to view your orders.');
          setLoading(false);
          return;
        }
        const res = await fetch(`${API_BASE_URL}/orders/my-orders`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.message || 'Failed to load orders');
        }
        setOrders(Array.isArray(data?.data) ? data.data : []);
      } catch (e) {
        setErr(e.message || 'Failed to load orders');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [getToken]);

  const downloadInvoice = async (orderId) => {
    try {
      const token = getToken();
      const res = await fetch(`${API_BASE_URL}/orders/${orderId}/invoice`, {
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
      a.download = `invoice-${orderId}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (e) {
      alert(e.message || 'Could not download invoice');
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="container mx-auto px-4 py-8 lg:py-12">
        <div className="max-w-4xl mx-auto">
          {/* Page Header */}
          <div className="mb-8">
            <h1 className="text-3xl lg:text-4xl font-black text-gray-900">My Orders</h1>
            <p className="text-base text-gray-600 mt-2">
              View your order history and track the status of your purchases.
            </p>
          </div>

          {loading && (
            <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
              <p className="text-gray-600">Loading your orders...</p>
            </div>
          )}

          {!loading && err && (
            <div className="text-center py-16 bg-white rounded-2xl border border-red-200">
              <p className="text-red-600 font-semibold">{err}</p>
              <a href="/auth/login" className="mt-4 inline-block bg-blue-600 text-white font-bold px-6 py-3 rounded-lg hover:bg-blue-700">
                Sign In
              </a>
            </div>
          )}

          {!loading && !err && orders.length > 0 && (
            <div className="space-y-6">
              {orders.map((order) => (
                <div
                  key={order._id}
                  className="bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-lg transition-shadow duration-300 overflow-hidden"
                >
                  {/* Order Header */}
                  <div className="bg-[#d3cbb3]/20 px-6 py-4 border-b border-[#d3cbb3] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="flex-1">
                      <h2 className="font-bold text-gray-800">Order: {order.trackingId || order._id}</h2>
                      <p className="text-sm text-gray-500">
                        Placed on {new Date(order.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className={`text-xs font-bold px-3 py-1 rounded-full ${getStatusChipClass(order.orderStatus)}`}>
                        {order.orderStatus || 'Pending'}
                      </span>
                      <span className={`text-xs font-bold px-3 py-1 rounded-full ${getPaymentChipClass(order?.paymentDetails?.status)}`}>
                        {(String(order?.paymentDetails?.status || '')).toLowerCase() === 'paid' ? 'Success' : (order?.paymentDetails?.status || 'Unknown')}
                      </span>
                      <button
                        type="button"
                        onClick={() => downloadInvoice(order._id)}
                        className="text-sm font-bold text-blue-600 hover:underline flex items-center gap-1"
                      >
                        <FileText className="h-4 w-4" />
                        Invoice
                      </button>
                    </div>
                  </div>

                  {/* Order Body */}
                  <div className="p-6 flex justify-between items-center">
                    <div className="flex items-center gap-4">
                      <div className="flex -space-x-4">
                        {(order.items || []).slice(0, 3).map((item, index) => (
                          <img
                            key={item.product || index}
                            src={item.image || '/images/products/placeholder.png'}
                            alt={item.name || 'Product'}
                            className="h-14 w-14 rounded-full object-cover border-2 border-white shadow-md"
                          />
                        ))}
                      </div>
                      <div>
                        <p className="font-bold text-gray-800">₹{Number(order.totalAmount || 0).toLocaleString()}</p>
                        <p className="text-sm text-gray-500">{(order.items || []).length} item(s)</p>
                      </div>
                    </div>
                    <Link to={`/order/${order._id}`} className="text-gray-500 hover:text-blue-600">
                      <ChevronRight className="h-6 w-6" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && !err && orders.length === 0 && (
            <div className="text-center py-16 bg-white rounded-2xl border border-gray-200">
              <Package className="h-16 w-16 mx-auto text-gray-400" />
              <h2 className="mt-4 text-xl font-bold text-gray-800">No Orders Yet</h2>
              <p className="mt-2 text-gray-500">You haven't placed any orders with us. Let's change that!</p>
              <a href="/" className="mt-6 inline-block bg-blue-600 text-white font-bold px-6 py-3 rounded-lg hover:bg-blue-700">
                Start Shopping
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Orders;