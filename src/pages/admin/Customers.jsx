import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Edit3, Trash2, Search, User as UserIcon, Shield, UserCheck, UserX, X, Ban, CheckCircle } from 'lucide-react';
import { API_BASE_URL } from '../../utils/constants';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import ConfirmationModal from '../../components/common/ConfirmationModal';

const UserFormDrawer = ({ user, onSubmit, onCancel, isOpen }) => {
  const isEditing = !!user;
  const [formData, setFormData] = useState({
    name: '',
    emailId: '',
    phone: '',
    password: '',
    role: 'user',
    userType: 'standard',
  });

  useEffect(() => {
    if (isOpen) {
      setFormData({
        name: user?.name || '',
        emailId: user?.emailId || '',
        phone: user?.phone || '',
        password: '', // Always clear password on open
        role: user?.role || 'user',
        userType: user?.userType || 'standard',
      });
    }
  }, [user, isOpen]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.emailId.trim()) {
      toast.error('Name and Email are required.');
      return;
    }
    if (!isEditing && !formData.password) {
      toast.error('Password is required for new customers.');
      return;
    }
    onSubmit(formData);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black/50" onClick={onCancel} />
      <div className="absolute right-0 top-0 h-full w-full max-w-lg bg-white dark:bg-[#1E1E1E] shadow-2xl">
        <div className="flex h-full flex-col">
          <div className="border-b border-[#E4E4E7] dark:border-[#333333] px-6 py-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-[#111827] dark:text-white">
                {isEditing ? 'Edit Customer' : 'Create New Customer'}
              </h2>
              <button onClick={onCancel} className="rounded-lg p-2 text-[#6B7280] hover:bg-[#F3F4F6] dark:hover:bg-[#2A2A2A]">
                <X size={20} />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-[#374151] dark:text-[#D1D5DB] mb-2">Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-[#D1D5DB] rounded-lg bg-white dark:bg-[#262626] text-[#111827] dark:text-white focus:ring-2 focus:ring-[#3B82F6]"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#374151] dark:text-[#D1D5DB] mb-2">Email Address</label>
                <input
                  type="email"
                  name="emailId"
                  value={formData.emailId}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-[#D1D5DB] rounded-lg bg-white dark:bg-[#262626] text-[#111827] dark:text-white focus:ring-2 focus:ring-[#3B82F6]"
                  required
                  disabled={isEditing}
                />
                {isEditing && <p className="text-xs text-gray-500 mt-1">Email cannot be changed.</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-[#374151] dark:text-[#D1D5DB] mb-2">Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-[#D1D5DB] rounded-lg bg-white dark:bg-[#262626] text-[#111827] dark:text-white focus:ring-2 focus:ring-[#3B82F6]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#374151] dark:text-[#D1D5DB] mb-2">
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder={isEditing ? 'Leave blank to keep current password' : 'Enter a strong password'}
                  className="w-full px-3 py-2 border border-[#D1D5DB] rounded-lg bg-white dark:bg-[#262626] text-[#111827] dark:text-white focus:ring-2 focus:ring-[#3B82F6]"
                  required={!isEditing}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#374151] dark:text-[#D1D5DB] mb-2">Role</label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-[#D1D5DB] rounded-lg bg-white dark:bg-[#262626] text-[#111827] dark:text-white focus:ring-2 focus:ring-[#3B82F6]"
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#374151] dark:text-[#D1D5DB] mb-2">User Type</label>
                <select
                  name="userType"
                  value={formData.userType}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-[#D1D5DB] rounded-lg bg-white dark:bg-[#262626] text-[#111827] dark:text-white focus:ring-2 focus:ring-[#3B82F6]"
                >
                  <option value="standard">Standard</option>
                  <option value="premium">Premium</option>
                  <option value="guest">Guest</option>
                </select>
              </div>
            </form>
          </div>

          <div className="border-t border-[#E4E4E7] px-6 py-4">
            <div className="flex justify-end space-x-3">
              <button type="button" onClick={onCancel} className="px-4 py-2 text-sm font-medium text-[#374151] bg-white border border-[#D1D5DB] rounded-lg hover:bg-[#F9FAFB]">
                Cancel
              </button>
              <button type="button" onClick={handleSubmit} className="px-4 py-2 text-sm font-medium text-white rounded-lg bg-gradient-to-b from-[#252525] to-[#0F0F0F] hover:from-[#2d2d2d]">
                {isEditing ? 'Update Customer' : 'Create Customer'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const AdminCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const { getToken, user: currentUser } = useAuth();

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Delete confirmation modal state
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmTargetId, setConfirmTargetId] = useState(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const token = getToken();
      const res = await fetch(`${API_BASE_URL}/users?_=${Date.now()}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      });
      const data = await res.json();
      if (res.ok) {
        setCustomers(data.data || []);
      } else {
        throw new Error(data.message || 'Failed to fetch customers');
      }
    } catch (err) {
      console.error(err);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const handleApiCall = async (url, method, body, action) => {
    const toastId = toast.loading(action || 'Processing...');
    try {
      const token = getToken();

      const headers = { Authorization: `Bearer ${token}` };
      const options = { method, headers };

      // Only send JSON body and content-type when body is provided
      if (body !== null && body !== undefined) {
        headers['Content-Type'] = 'application/json';
        options.body = JSON.stringify(body);
      }

      const res = await fetch(url, options);

      // Safely parse JSON only if present
      const isJson = res.headers.get('content-type')?.includes('application/json');
      const data = isJson ? await res.json() : {};

      if (!res.ok) throw new Error(data.message || `Request failed (${res.status})`);

      toast.success(data.message || 'Action successful!', { id: toastId });
      fetchCustomers();
      return { success: true };
    } catch (err) {
      toast.error(err.message || 'Request failed', { id: toastId });
      return { success: false };
    }
  };

  const handleSubmit = async (formData) => {
    let payload = { ...formData };
    if (editingUser && !payload.password) {
      delete payload.password;
    }

    const url = editingUser ? `${API_BASE_URL}/users/${editingUser._id}` : `${API_BASE_URL}/users`;
    const method = editingUser ? 'PUT' : 'POST';
    const action = editingUser ? 'Updating customer...' : 'Creating customer...';

    const { success } = await handleApiCall(url, method, payload, action);

    if (success) {
      setIsFormOpen(false);
      setEditingUser(null);
    }
  };

  const handleDelete = (id) => {
    if (currentUser._id === id) {
      toast.error("You cannot delete your own account.");
      return;
    }
    setConfirmTargetId(id);
    setConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!confirmTargetId) return;
    setConfirmLoading(true);
    await handleApiCall(`${API_BASE_URL}/users/${confirmTargetId}`, 'DELETE', undefined, 'Deleting customer...');
    setConfirmLoading(false);
    setConfirmOpen(false);
    setConfirmTargetId(null);
  };

  const handleToggleBlock = (id) => {
    handleApiCall(`${API_BASE_URL}/users/${id}/toggle-block`, 'PATCH', null, 'Updating status...');
  };

  const filteredCustomers = customers.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.emailId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterRole === 'all' || c.role === filterRole;
    return matchesSearch && matchesFilter;
  });

  const totalPages = Math.max(1, Math.ceil(filteredCustomers.length / pageSize));
  const paginatedCustomers = filteredCustomers.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const totalCustomers = customers.length;
  const adminCount = customers.filter(c => c.role === 'admin').length;
  const activeCount = customers.filter(c => !c.isBlocked).length;

  return (
    <div className="min-h-screen bg-[#F3F3F3] dark:bg-[#0A0A0A] p-6 md:p-8">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-[#111827] dark:text-white mb-2">Customer Management</h1>
        <p className="text-[#6B7280] dark:text-[#9CA3AF]">Administer and manage all customer accounts</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#6B7280]">Total Customers</p>
              <p className="text-2xl font-bold text-[#111827] dark:text-white">{totalCustomers}</p>
            </div>
            <div className="h-12 w-12 bg-[#EFF6FF] dark:bg-[#1E3A8A]/20 rounded-lg flex items-center justify-center">
              <UserIcon className="h-6 w-6 text-[#3B82F6]" />
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#6B7280]">Administrators</p>
              <p className="text-2xl font-bold text-[#111827] dark:text-white">{adminCount}</p>
            </div>
            <div className="h-12 w-12 bg-[#FDF2F8] dark:bg-[#831843]/20 rounded-lg flex items-center justify-center">
              <Shield className="h-6 w-6 text-[#DB2777]" />
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#6B7280]">Active Accounts</p>
              <p className="text-2xl font-bold text-[#111827] dark:text-white">{activeCount}</p>
            </div>
            <div className="h-12 w-12 bg-[#ECFDF5] dark:bg-[#14532D]/20 rounded-lg flex items-center justify-center">
              <UserCheck className="h-6 w-6 text-[#10B981]" />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border p-6 mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[#9CA3AF]" />
              <input
                type="text"
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                className="pl-10 pr-4 py-2 border rounded-lg bg-white dark:bg-[#262626] text-[#111827] placeholder-[#6B7280] focus:ring-2 focus:ring-[#3B82F6] w-full md:w-80"
              />
            </div>
            <select
              value={filterRole}
              onChange={(e) => { setFilterRole(e.target.value); setCurrentPage(1); }}
              className="px-3 py-2 border rounded-lg bg-white dark:bg-[#262626] text-[#111827] focus:ring-2 focus:ring-[#3B82F6]"
            >
              <option value="all">All Roles</option>
              <option value="admin">Admins</option>
              <option value="user">Users</option>
            </select>
          </div>
          <button
            onClick={() => { setEditingUser(null); setIsFormOpen(true); }}
            className="px-4 py-2 bg-gradient-to-b from-[#252525] to-[#0F0F0F] text-white rounded-lg flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Create Customer
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">Loading customers...</div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-[#F9FAFB] dark:bg-[#262626] border-b">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase">Customer</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase">Role</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase">Joined On</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-[#6B7280] uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E4E7] dark:divide-[#333333]">
                  {paginatedCustomers.map(c => (
                    <tr key={c._id} className="hover:bg-[#F9FAFB] dark:hover:bg-[#262626]">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="h-10 w-10 flex-shrink-0 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                            <span className="text-lg font-semibold text-gray-600 dark:text-gray-300">{c.name.charAt(0).toUpperCase()}</span>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-[#111827] dark:text-white">{c.name}</div>
                            <div className="text-sm text-[#6B7280]">{c.emailId}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${c.role === 'admin' ? 'bg-[#FDF2F8] text-[#9D174D]' : 'bg-[#EFF6FF] text-[#1E40AF]'}`}>
                          {c.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${c.isBlocked ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                          {c.isBlocked ? 'Blocked' : 'Active'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-[#6B7280]">
                        {new Date(c.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => handleToggleBlock(c._id)}
                            title={c.isBlocked ? 'Unblock' : 'Block'}
                            className={`p-1 text-[#6B7280] ${currentUser?._id === c._id ? 'cursor-not-allowed text-gray-400' : (c.isBlocked ? 'hover:text-green-600' : 'hover:text-red-600')}`}
                            disabled={currentUser?._id === c._id}
                          >
                            {c.isBlocked ? <CheckCircle className="h-4 w-4" /> : <Ban className="h-4 w-4" />}
                          </button>
                          <button onClick={() => { setEditingUser(c); setIsFormOpen(true); }} title="Edit" className="p-1 text-[#6B7280] hover:text-[#3B82F6]">
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(c._id)}
                            title="Delete"
                            className={`p-1 text-[#6B7280] ${currentUser?._id === c._id ? 'cursor-not-allowed text-gray-400' : 'hover:text-[#EF4444]'}`}
                            disabled={currentUser?._id === c._id}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {paginatedCustomers.length === 0 && (
                    <tr>
                      <td colSpan={5} className="text-center py-12">
                        <UserX className="mx-auto h-12 w-12 text-[#9CA3AF]" />
                        <h3 className="mt-2 text-sm font-medium text-[#111827] dark:text-white">No customers found</h3>
                        <p className="mt-1 text-sm text-[#6B7280]">Try adjusting your search or create a new customer.</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {filteredCustomers.length > pageSize && (
              <div className="px-4 py-3 flex items-center justify-between border-t bg-white dark:bg-[#1E1E1E]">
                <p className="text-sm text-[#6B7280]">
                  Showing {(currentPage - 1) * pageSize + 1} to {Math.min(currentPage * pageSize, filteredCustomers.length)} of {filteredCustomers.length}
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

      <UserFormDrawer
        user={editingUser}
        isOpen={isFormOpen}
        onCancel={() => { setIsFormOpen(false); setEditingUser(null); }}
        onSubmit={handleSubmit}
      />

      <ConfirmationModal
        isOpen={confirmOpen}
        onClose={() => { if (!confirmLoading) { setConfirmOpen(false); setConfirmTargetId(null); } }}
        onConfirm={confirmDelete}
        title="Delete Customer"
        message="Are you sure you want to permanently delete this customer? This action cannot be undone."
        confirmText="Delete"
        loading={confirmLoading}
      />
    </div>
  );
};

export default AdminCustomers;
