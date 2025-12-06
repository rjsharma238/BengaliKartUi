import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { API_BASE_URL } from '../../utils/constants';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import {
  Search,
  RefreshCcw,
  Eye,
  Truck,
  CheckCircle,
  Ban,
} from 'lucide-react';

const STATUS_OPTIONS = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

const pillClassFor = (status) => {
  const s = String(status || '').toLowerCase();
  switch (s) {
    case 'pending':
      return 'bg-yellow-100 text-yellow-800';
    case 'processing':
      return 'bg-blue-100 text-blue-800';
    case 'shipped':
      return 'bg-indigo-100 text-indigo-800';
    case 'delivered':
      return 'bg-green-100 text-green-800';
    case 'cancelled':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

// Payment status pill (based on paymentDetails.status)
const payPillClassFor = (status) => {
  const s = String(status || '').toLowerCase();
  switch (s) {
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

const formatDateTime = (iso) =>
  new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

const formatINR = (v) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(
    Number(v || 0)
  );

export default function AdminOrders() {
  const { getToken } = useAuth();

  // Data state
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  // UI state (mirrors Customers page patterns)
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Fetch all orders (admin)
  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const token = getToken();
      const res = await fetch(`${API_BASE_URL}/orders/admin/all`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || 'Failed to fetch orders');
      setOrders(Array.isArray(data?.data) ? data.data : []);
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Aggregate stats (like Customers)
  const totals = useMemo(() => {
    const total = orders.length;
    const delivered = orders.filter(o => String(o.orderStatus).toLowerCase() === 'delivered').length;
    const pending = orders.filter(o => String(o.orderStatus).toLowerCase() === 'pending').length;
    const revenue = orders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
    return { total, delivered, pending, revenue };
  }, [orders]);

  // Filters and pagination
  const filteredOrders = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return orders.filter(o => {
      const matchStatus = statusFilter === 'all' || String(o.orderStatus).toLowerCase() === statusFilter.toLowerCase();
      const inTracking = String(o.trackingId || '').toLowerCase().includes(term);
      const inId = String(o._id || '').toLowerCase().includes(term);
      const inUser =
        String(o?.user?.name || '').toLowerCase().includes(term) ||
        String(o?.user?.emailId || '').toLowerCase().includes(term);
      const matchSearch = term.length === 0 || inTracking || inId || inUser;
      return matchStatus && matchSearch;
    });
  }, [orders, searchTerm, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / pageSize));
  const pageOrders = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredOrders.slice(start, start + pageSize);
  }, [filteredOrders, currentPage]);

  // Update status (admin)
  const updateStatus = async (orderId, newStatus) => {
    if (!STATUS_OPTIONS.includes(newStatus)) {
      toast.error('Invalid status');
      return;
    }
    const toastId = toast.loading('Updating status...');
    try {
      const token = getToken();
      const res = await fetch(`${API_BASE_URL}/orders/admin/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || 'Failed to update status');
      toast.success('Status updated', { id: toastId });
      await fetchOrders();
    } catch (err) {
      toast.error(err.message || 'Failed to update status', { id: toastId });
    }
  };

  const linkToDetail = (orderId) => {
    // Open the customer detail route in a new tab (works today; dedicated admin view can be added later)
    window.open(`/order/${orderId}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-h-screen bg-[#F3F3F3] dark:bg-[#0A0A0A] p-6 md:p-8">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-[#111827] dark:text-white mb-2">Order Management</h1>
        <p className="text-[#6B7280] dark:text-[#9CA3AF]">Create, track and manage customer orders</p>
      </div>

      {/* Stats cards (similar to Customers) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#6B7280]">Total Orders</p>
              <p className="text-2xl font-bold text-[#111827] dark:text-white">{totals.total}</p>
            </div>
            <div className="h-12 w-12 bg-[#EFF6FF] dark:bg-[#1E3A8A]/20 rounded-lg flex items-center justify-center">
              <ClipboardIcon />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#6B7280]">Pending</p>
              <p className="text-2xl font-bold text-[#111827] dark:text-white">{totals.pending}</p>
            </div>
            <div className="h-12 w-12 bg-[#FEFCE8] dark:bg-[#854D0E]/20 rounded-lg flex items-center justify-center">
              <Ban className="h-6 w-6 text-[#CA8A04]" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#6B7280]">Delivered</p>
              <p className="text-2xl font-bold text-[#111827] dark:text-white">{totals.delivered}</p>
            </div>
            <div className="h-12 w-12 bg-[#ECFDF5] dark:bg-[#14532D]/20 rounded-lg flex items-center justify-center">
              <CheckCircle className="h-6 w-6 text-[#10B981]" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#6B7280]">Revenue</p>
              <p className="text-2xl font-bold text-[#111827] dark:text-white">{formatINR(totals.revenue)}</p>
            </div>
            <div className="h-12 w-12 bg-[#F0FDFA] dark:bg-[#115E59]/20 rounded-lg flex items-center justify-center">
              <RupeeIcon />
            </div>
          </div>
        </div>
      </div>

      {/* Toolbar (search, filter, refresh) */}
      <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border p-6 mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9CA3AF]" />
              <input
                type="text"
                placeholder="Search by tracking ID, order ID, customer name/email..."
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                className="pl-10 pr-4 py-2 border rounded-lg bg-white dark:bg-[#262626] text-[#111827] placeholder-[#6B7280] focus:ring-2 focus:ring-[#3B82F6] w-full md:w-96"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
              className="px-3 py-2 border rounded-lg bg-white dark:bg-[#262626] text-[#111827] focus:ring-2 focus:ring-[#3B82F6]"
            >
              <option value="all">All Statuses</option>
              {STATUS_OPTIONS.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <button
            onClick={fetchOrders}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border bg-white dark:bg-[#262626]"
            title="Refresh"
          >
            <RefreshCcw className="h-4 w-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">Loading orders...</div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-[#F9FAFB] dark:bg-[#262626] border-b">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase">Order</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase">Customer</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase">Amount</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase">Items</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase">Created</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase">Payment</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-[#6B7280] uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E4E7] dark:divide-[#333333]">
                  {pageOrders.map((o) => (
                    <tr key={o._id} className="hover:bg-[#F9FAFB] dark:hover:bg-[#262626]">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-[#111827] dark:text-white">
                            {o.trackingId || o._id}
                          </span>
                          <span className="text-xs text-[#6B7280]">ID: {o._id}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-[#111827] dark:text-white">{o?.user?.name || '-'}</div>
                        <div className="text-sm text-[#6B7280]">{o?.user?.emailId || '-'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-[#111827] dark:text-white">
                        {formatINR(o.totalAmount)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-[#111827] dark:text-white">
                        <div className="flex items-center gap-3 flex-wrap max-w-xs">
                          {(o.items || []).slice(0, 2).map((it, idx) => (
                            <div key={idx} className="flex items-center gap-2">
                              <span className="text-xs font-medium truncate max-w-[140px]">{it.name}</span>
                              {Array.isArray(it.comboColours) && it.comboColours.length > 0 && (
                                <span className="inline-flex items-center gap-1">
                                  {it.comboColours.slice(0, 4).map((c, i) => (
                                    <span key={i} className="w-3 h-3 rounded-full border" style={{ background: c }} />
                                  ))}
                                </span>
                              )}
                            </div>
                          ))}
                          {(o.items || []).length > 2 && (
                            <span className="text-xs text-[#6B7280]">+{(o.items || []).length - 2} more</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-[#6B7280]">
                        {formatDateTime(o.createdAt)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${pillClassFor(o.orderStatus)}`}>
                          {o.orderStatus || 'Pending'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${payPillClassFor(o?.paymentDetails?.status)}`}>
                          {(o?.paymentDetails?.status) || 'Unknown'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => linkToDetail(o._id)}
                            className="p-1 text-[#6B7280] hover:text-[#3B82F6]"
                            title="View"
                          >
                            <Eye className="h-4 w-4" />
                          </button>

                          {/* Quick status transitions */}
                          {String(o.orderStatus).toLowerCase() === 'pending' && (
                            <button
                              onClick={() => updateStatus(o._id, 'Processing')}
                              className="p-1 text-indigo-600 hover:text-indigo-800"
                              title="Move to Processing"
                            >
                              <Truck className="h-4 w-4" />
                            </button>
                          )}
                          {String(o.orderStatus).toLowerCase() === 'processing' && (
                            <button
                              onClick={() => updateStatus(o._id, 'Shipped')}
                              className="p-1 text-green-600 hover:text-green-800"
                              title="Mark as Shipped"
                            >
                              <CheckCircle className="h-4 w-4" />
                            </button>
                          )}

                          {/* Generic status selector */}
                          <select
                            value={o.orderStatus || 'Pending'}
                            onChange={(e) => updateStatus(o._id, e.target.value)}
                            className="px-2 py-1 border rounded-md bg-white dark:bg-[#262626] text-[#111827]"
                            title="Change status"
                          >
                            {STATUS_OPTIONS.map(s => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {pageOrders.length === 0 && (
                    <tr>
                      <td colSpan={8} className="text-center py-12">
                        <div className="mx-auto h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center">
                          <ClipboardIcon />
                        </div>
                        <h3 className="mt-2 text-sm font-medium text-[#111827] dark:text-white">No orders found</h3>
                        <p className="mt-1 text-sm text-[#6B7280]">Try adjusting your search or filters.</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {filteredOrders.length > pageSize && (
              <div className="px-4 py-3 flex items-center justify-between border-t bg-white dark:bg-[#1E1E1E]">
                <p className="text-sm text-[#6B7280]">
                  Showing {(currentPage - 1) * pageSize + 1} to {Math.min(currentPage * pageSize, filteredOrders.length)} of {filteredOrders.length}
                </p>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1 rounded-md disabled:bg-gray-200 disabled:text-gray-500 disabled:cursor-not-allowed bg-white dark:bg-[#262626] border"
                  >
                    Previous
                  </button>
                  <span className="px-3 py-1 text-sm">Page {currentPage} of {totalPages}</span>
                  <button
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1 rounded-md disabled:bg-gray-200 disabled:text-gray-500 disabled:cursor-not-allowed bg-white dark:bg-[#262626] border"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

/* Icons used in stat cards (simple inline SVGs for consistency with Customers page look) */
function ClipboardIcon() {
  return (
    <svg className="h-6 w-6 text-[#3B82F6]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
    </svg>
  );
}

function RupeeIcon() {
  return (
    <svg className="h-6 w-6 text-[#0EA5E9]" viewBox="0 0 24 24" fill="currentColor">
      <path d="M6 4h12v2H6a2 2 0 000 4h6a4 4 0 010 8H6v-2h6a2 2 0 100-4H6V8h12V6H6V4z" />
    </svg>
  );
}