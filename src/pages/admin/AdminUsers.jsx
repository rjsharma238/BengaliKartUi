import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Edit3, Trash2, Search, User as UserIcon, Shield, UserCheck, UserX, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { API_BASE_URL } from '../../utils/constants';
import { toast } from 'react-hot-toast';

// -------- USER FORM (Drawer) --------
const UserFormDrawer = ({ user, onSubmit, onCancel, isOpen }) => {
    const isEditing = !!user;
    const [formData, setFormData] = useState({
        name: '',
        emailId: '',
        password: '',
        role: 'user',
        userType: 'standard',
    });

    useEffect(() => {
        if (isOpen) {
            setFormData({
                name: user?.name || '',
                emailId: user?.emailId || '',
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
            toast.error('Password is required for new users.');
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
                                {isEditing ? 'Edit User' : 'Create New User'}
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
                                    disabled={isEditing} // Prevent editing email as it's a unique ID
                                />
                                {isEditing && <p className="text-xs text-gray-500 mt-1">Email cannot be changed.</p>}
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
                                {isEditing ? 'Update User' : 'Create User'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// -------- ADMIN USERS (Main Page) --------
const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterRole, setFilterRole] = useState('all');
    const { getToken, user: currentUser } = useAuth();

    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    const fetchUsers = useCallback(async () => {
        setLoading(true);
        try {
            const token = getToken();
            const res = await fetch(`${API_BASE_URL}/users?_=${Date.now()}`, {
                headers: { Authorization: `Bearer ${token}` },
                cache: 'no-store',
            });
            const data = await res.json();
            if (res.ok) {
                setUsers(data.data || []);
            } else {
                throw new Error(data.message || 'Failed to fetch users');
            }
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    }, [getToken]);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const handleApiCall = async (url, method, body) => {
        const toastId = toast.loading(method === 'POST' ? 'Creating user...' : 'Updating user...');
        try {
            const token = getToken();
            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify(body),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'An error occurred');

            toast.success(`User ${method === 'POST' ? 'created' : 'updated'} successfully!`, { id: toastId });
            fetchUsers();
            return { success: true };
        } catch (err) {
            toast.error(err.message, { id: toastId });
            return { success: false };
        }
    };

    const handleSubmit = async (formData) => {
        let payload = { ...formData };
        // If password is not provided during edit, don't send it
        if (editingUser && !payload.password) {
            delete payload.password;
        }

        const url = editingUser ? `${API_BASE_URL}/users/${editingUser._id}` : `${API_BASE_URL}/users`;
        const method = editingUser ? 'PUT' : 'POST';

        const { success } = await handleApiCall(url, method, payload);
        if (success) {
            setIsFormOpen(false);
            setEditingUser(null);
        }
    };

    const handleDelete = async (userId) => {
        if (currentUser._id === userId) {
            toast.error("You cannot delete your own account.");
            return;
        }
        if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
            const toastId = toast.loading('Deleting user...');
            try {
                const token = getToken();
                const res = await fetch(`${API_BASE_URL}/users/${userId}`, {
                    method: 'DELETE',
                    headers: { Authorization: `Bearer ${token}` },
                });
                const data = await res.json();
                if (!res.ok) throw new Error(data.message || 'Failed to delete');

                toast.success('User deleted successfully', { id: toastId });
                fetchUsers();
            } catch (err) {
                toast.error(err.message, { id: toastId });
            }
        }
    };

    const filteredUsers = users.filter(u => {
        const matchesSearch = u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            u.emailId.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesFilter = filterRole === 'all' || u.role === filterRole;
        return matchesSearch && matchesFilter;
    });

    const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
    const paginatedUsers = filteredUsers.slice((currentPage - 1) * pageSize, currentPage * pageSize);

    const totalUsers = users.length;
    const adminCount = users.filter(u => u.role === 'admin').length;
    const userCount = users.filter(u => u.role === 'user').length;

    return (
        <div className="min-h-screen bg-[#F3F3F3] dark:bg-[#0A0A0A] p-6 md:p-8">
            <div className="mb-6">
                <h1 className="text-2xl md:text-3xl font-bold text-[#111827] dark:text-white mb-2">User Management</h1>
                <p className="text-[#6B7280] dark:text-[#9CA3AF]">Administer and manage all user accounts</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-[#6B7280]">Total Users</p>
                            <p className="text-2xl font-bold text-[#111827] dark:text-white">{totalUsers}</p>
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
                            <p className="text-sm text-[#6B7280]">Standard Users</p>
                            <p className="text-2xl font-bold text-[#111827] dark:text-white">{userCount}</p>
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
                        Create User
                    </button>
                </div>
            </div>

            <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border overflow-hidden">
                {loading ? (
                    <div className="p-8 text-center">Loading users...</div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-[#F9FAFB] dark:bg-[#262626] border-b">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase">User</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase">Role</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase">Created At</th>
                                        <th className="px-6 py-3 text-right text-xs font-medium text-[#6B7280] uppercase">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#E4E4E7] dark:divide-[#333333]">
                                    {paginatedUsers.map(u => (
                                        <tr key={u._id} className="hover:bg-[#F9FAFB] dark:hover:bg-[#262626]">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="h-10 w-10 flex-shrink-0 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                                                        <span className="text-lg font-semibold text-gray-600 dark:text-gray-300">{u.name.charAt(0).toUpperCase()}</span>
                                                    </div>
                                                    <div className="ml-4">
                                                        <div className="text-sm font-medium text-[#111827] dark:text-white">{u.name}</div>
                                                        <div className="text-sm text-[#6B7280]">{u.emailId}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${u.role === 'admin' ? 'bg-[#FDF2F8] text-[#9D174D]' : 'bg-[#EFF6FF] text-[#1E40AF]'}`}>
                                                    {u.role}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-[#6B7280]">
                                                {new Date(u.createdAt).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <div className="flex items-center justify-end space-x-2">
                                                    <button onClick={() => { setEditingUser(u); setIsFormOpen(true); }} title="Edit" className="p-1 text-[#6B7280] hover:text-[#3B82F6]">
                                                        <Edit3 className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(u._id)}
                                                        title="Delete"
                                                        className={`p-1 text-[#6B7280] ${currentUser?._id === u._id ? 'cursor-not-allowed text-gray-400' : 'hover:text-[#EF4444]'}`}
                                                        disabled={currentUser?._id === u._id}
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {paginatedUsers.length === 0 && (
                                        <tr>
                                            <td colSpan={4} className="text-center py-12">
                                                <UserX className="mx-auto h-12 w-12 text-[#9CA3AF]" />
                                                <h3 className="mt-2 text-sm font-medium text-[#111827] dark:text-white">No users found</h3>
                                                <p className="mt-1 text-sm text-[#6B7280]">Try adjusting your search or create a new user.</p>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {filteredUsers.length > pageSize && (
                            <div className="px-4 py-3 flex items-center justify-between border-t bg-white dark:bg-[#1E1E1E]">
                                <p className="text-sm text-[#6B7280]">
                                    Showing {(currentPage - 1) * pageSize + 1} to {Math.min(currentPage * pageSize, filteredUsers.length)} of {filteredUsers.length}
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
        </div>
    );
};

export default AdminUsers;