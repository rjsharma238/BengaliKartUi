// src/pages/admin/AdminOffers.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Edit3, Trash2, Eye, EyeOff, Search, Upload, X, Calendar, Tag, DollarSign, Target } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { API_BASE_URL } from '../../utils/constants';
import { toast } from 'react-hot-toast';
import { resolveImageUrl } from '../../utils/helpers';

// Theme background options (kept from first code)
const offerBackgrounds = {
  blue: '/uploads/bg-explore-offer-coupon-1-1758466982137-592960796.png',
  orange: '/uploads/Saving-Zone-1744117319-1758468522084-123360379.webp',
  green: '/uploads/Saving-Zone-1744117319-1758468522084-123360379.webp',
};

// -------- OFFER FORM (Drawer) --------
// Uses immediate image upload (same functionality as your first code) — no cropping.
const OfferFormDrawer = ({ offer, onSubmit, onCancel, isOpen }) => {
  const { getToken } = useAuth();

  const [formData, setFormData] = useState({
    title: offer?.title || '',
    subtitle: offer?.subtitle || '',
    code: offer?.code || '',
    bgImage: offer?.bgImage || offerBackgrounds.blue,
    discount: offer?.discount ?? 0,
    type: offer?.type || 'percentage',
    minOrder: offer?.minOrder ?? 0,
    validUntil: offer?.validUntil ? new Date(offer.validUntil).toISOString().split('T')[0] : '',
    isActive: offer?.isActive !== undefined ? offer.isActive : true,
  });
  const [isUploading, setIsUploading] = useState(false);

  // When offer prop changes (edit), update internal form state
  useEffect(() => {
    setFormData({
      title: offer?.title || '',
      subtitle: offer?.subtitle || '',
      code: offer?.code || '',
      bgImage: offer?.bgImage || offerBackgrounds.blue,
      discount: offer?.discount ?? 0,
      type: offer?.type || 'percentage',
      minOrder: offer?.minOrder ?? 0,
      validUntil: offer?.validUntil ? new Date(offer.validUntil).toISOString().split('T')[0] : '',
      isActive: offer?.isActive !== undefined ? offer.isActive : true,
    });
  }, [offer, isOpen]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : (type === 'number' ? (value === '' ? '' : Number(value)) : value) }));
  };

  const handleColorChange = (color) => {
    setFormData(prev => ({ ...prev, bgImage: offerBackgrounds[color] }));
  };

  // Immediate upload when user selects file, exactly like first code
  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const token = getToken();
      const uploadData = new FormData();
      uploadData.append('image', file);

      const res = await fetch(`${API_BASE_URL}/upload/image`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: uploadData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Upload failed');

      // Set returned path (same as first code)
      setFormData(prev => ({ ...prev, bgImage: data.filePath || data.data?.secure_url || prev.bgImage }));
      toast.success('Image uploaded');
    } catch (err) {
      console.error('Image upload error', err);
      toast.error(err.message || 'Image upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Basic required checks like first code
    if (!formData.title?.trim() || !formData.code?.trim()) {
      toast.error('Please fill title and code');
      return;
    }
    if (formData.type !== 'shipping' && (!formData.discount || formData.discount <= 0)) {
      toast.error('Please enter valid discount');
      return;
    }
    onSubmit(formData);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50" onClick={onCancel} />

      {/* Slide Panel (matches second chat style) */}
      <div className="absolute right-0 top-0 h-full w-full max-w-2xl bg-white dark:bg-[#1E1E1E] shadow-2xl">
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="border-b border-[#E4E4E7] dark:border-[#333333] px-6 py-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-[#111827] dark:text-white">
                {offer ? 'Edit Offer' : 'Create New Offer'}
              </h2>
              <button
                onClick={onCancel}
                className="rounded-lg p-2 text-[#6B7280] hover:bg-[#F3F4F6] dark:hover:bg-[#2A2A2A] transition-all duration-150"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Title & Code */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#374151] dark:text-[#D1D5DB] mb-2">Title</label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-[#D1D5DB] rounded-lg bg-white dark:bg-[#262626] text-[#111827] dark:text-white focus:ring-2 focus:ring-[#3B82F6] focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#374151] dark:text-[#D1D5DB] mb-2">Coupon Code</label>
                  <input
                    type="text"
                    name="code"
                    value={formData.code}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-[#D1D5DB] rounded-lg bg-white dark:bg-[#262626] text-[#111827] dark:text-white focus:ring-2 focus:ring-[#3B82F6] focus:border-transparent"
                    required
                  />
                </div>
              </div>

              {/* Subtitle */}
              <div>
                <label className="block text-sm font-medium text-[#374151] dark:text-[#D1D5DB] mb-2">Subtitle</label>
                <input
                  type="text"
                  name="subtitle"
                  value={formData.subtitle}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-[#D1D5DB] rounded-lg bg-white dark:bg-[#262626] text-[#111827] dark:text-white focus:ring-2 focus:ring-[#3B82F6] focus:border-transparent"
                  required
                />
              </div>

              {/* Discount & MinOrder/Valid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#374151] dark:text-[#D1D5DB] mb-2">Discount Type</label>
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-[#D1D5DB] rounded-lg bg-white dark:bg-[#262626] text-[#111827] dark:text-white focus:ring-2 focus:ring-[#3B82F6] focus:border-transparent"
                  >
                    <option value="percentage">Percentage</option>
                    <option value="flat">Flat Amount</option>
                    <option value="shipping">Free Shipping</option>
                  </select>
                </div>

                {formData.type !== 'shipping' && (
                  <div>
                    <label className="block text-sm font-medium text-[#374151] dark:text-[#D1D5DB] mb-2">
                      Discount Value ({formData.type === 'percentage' ? '%' : '₹'})
                    </label>
                    <input
                      type="number"
                      name="discount"
                      value={formData.discount}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-[#D1D5DB] rounded-lg bg-white dark:bg-[#262626] text-[#111827] dark:text-white focus:ring-2 focus:ring-[#3B82F6] focus:border-transparent"
                      required={formData.type !== 'shipping'}
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#374151] dark:text-[#D1D5DB] mb-2">Minimum Order (₹)</label>
                  <input
                    type="number"
                    name="minOrder"
                    value={formData.minOrder}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-[#D1D5DB] rounded-lg bg-white dark:bg-[#262626] text-[#111827] dark:text-white focus:ring-2 focus:ring-[#3B82F6] focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#374151] dark:text-[#D1D5DB] mb-2">Valid Until</label>
                  <input
                    type="date"
                    name="validUntil"
                    value={formData.validUntil}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-[#D1D5DB] rounded-lg bg-white dark:bg-[#262626] text-[#111827] dark:text-white focus:ring-2 focus:ring-[#3B82F6] focus:border-transparent"
                  />
                </div>
              </div>

              {/* Background Image */}
              <div>
                <label className="block text-sm font-medium text-[#374151] dark:text-[#D1D5DB] mb-2">Background Image</label>
                <p className="text-xs text-[#9CA3AF] mb-2">Choose a theme or upload your own image (PNG/JPG up to 10MB)</p>

                {/* Colors */}
                <div className="flex space-x-2 mb-3">
                  {Object.keys(offerBackgrounds).map(color => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => handleColorChange(color)}
                      className={`w-8 h-8 rounded-full border-2 ${formData.bgImage === offerBackgrounds[color] ? 'border-purple-600' : 'border-gray-300'}`}
                      style={{ backgroundColor: color }}
                      aria-label={color}
                    />
                  ))}
                </div>

                {/* Upload area */}
                {/* <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed rounded-lg bg-[#F9FAFB] dark:bg-[#262626]">
                  <div className="space-y-1 text-center">
                    <Upload className="mx-auto h-10 w-10 text-[#9CA3AF]" />
                    <div className="flex text-sm text-[#6B7280] justify-center items-center">
                      <label className="relative cursor-pointer rounded-md font-medium text-[#3B82F6] hover:text-[#2563EB]">
                        <span>Upload a file</span>
                        <input type="file" accept="image/*" onChange={handleImageUpload} className="sr-only" />
                      </label>
                      <p className="pl-2">or drag and drop</p>
                    </div>
                    <p className="text-xs text-[#9CA3AF]">PNG, JPG, GIF up to 10MB</p>
                  </div>
                </div> */}

                {/* Preview */}
                {(formData.bgImage) && (
                  <img
                    src={resolveImageUrl(formData.bgImage)}
                    alt="Preview"
                    className="mt-3 h-32 w-full object-cover rounded-lg border border-[#E5E7EB]"
                  />
                )}
                {isUploading && <p className="text-sm text-gray-500 mt-2">Uploading...</p>}
              </div>

              {/* Active toggle */}
              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleInputChange}
                  id="isActive"
                  className="h-4 w-4 text-[#3B82F6] border-[#D1D5DB] rounded focus:ring-[#3B82F6]"
                />
                <label htmlFor="isActive" className="ml-2 text-sm text-[#374151]">Offer is active</label>
              </div>
            </form>
          </div>

          {/* Footer */}
          <div className="border-t border-[#E4E4E7] px-6 py-4">
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 text-sm font-medium text-[#374151] bg-white border border-[#D1D5DB] rounded-lg hover:bg-[#F9FAFB] active:scale-95"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                className="px-4 py-2 text-sm font-medium text-white rounded-lg bg-gradient-to-b from-[#252525] to-[#0F0F0F] hover:from-[#2d2d2d] active:scale-95"
              >
                {offer ? 'Update Offer' : 'Create Offer'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// -------- ADMIN OFFERS (Main Page) --------
const AdminOffers = () => {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingOffer, setEditingOffer] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const { getToken } = useAuth();

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8; // change as needed

  const fetchOffers = useCallback(async () => {
    setLoading(true);
    try {
      const token = getToken();
      const res = await fetch(`${API_BASE_URL}/offers`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      const data = await res.json();
      if (res.ok) setOffers(data.data || []);
      else {
        console.error('Fetch offers error', data);
      }
    } catch (err) {
      console.error('Fetch offers error', err);
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    fetchOffers();
  }, [fetchOffers]);

  // API helper preserved from first code
  const handleApiCall = async (url, method, body) => {
    try {
      const token = getToken();
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        ...(body && { body: JSON.stringify(body) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'An error occurred');
      fetchOffers();
      return { success: true };
    } catch (err) {
      alert(`Error: ${err.message}`);
      return { success: false };
    }
  };

  // Submit uses the same flow as first code (no cropper flow)
  const handleSubmit = async (formData) => {
    const url = editingOffer ? `${API_BASE_URL}/offers/${editingOffer._id}` : `${API_BASE_URL}/offers`;
    const method = editingOffer ? 'PUT' : 'POST';
    const { success } = await handleApiCall(url, method, formData);
    if (success) {
      setIsFormOpen(false);
      setEditingOffer(null);
      setCurrentPage(1); // optionally go to first page to see newly created offer
    }
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this offer?')) {
      handleApiCall(`${API_BASE_URL}/offers/${id}`, 'DELETE');
    }
  };

  // Use toggle-active endpoint from first code for minimal change
  const handleToggleActive = (id) => {
    handleApiCall(`${API_BASE_URL}/offers/${id}/toggle-active`, 'PATCH');
  };

  // Filtering & searching
  const filteredOffers = offers.filter(o => {
    const matchesSearch = (o.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (o.code || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' ||
      (filterStatus === 'active' && o.isActive) ||
      (filterStatus === 'inactive' && !o.isActive);
    return matchesSearch && matchesFilter;
  });

  // Pagination calculations
  const totalPages = Math.max(1, Math.ceil(filteredOffers.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedOffers = filteredOffers.slice((safeCurrentPage - 1) * pageSize, safeCurrentPage * pageSize);

  // Metrics
  const totalOffers = offers.length;
  const activeOffers = offers.filter(o => o.isActive).length;
  const expiredOffers = offers.filter(o => o.validUntil && new Date(o.validUntil) < new Date()).length;
  const avgDiscount = offers.length ? Math.round(offers.reduce((acc, o) => acc + (o.discount || 0), 0) / offers.length) : 0;

  return (
    <div className="min-h-screen bg-[#F3F3F3] dark:bg-[#0A0A0A] p-6 md:p-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-[#111827] dark:text-white mb-2">Offer Management</h1>
        <p className="text-[#6B7280] dark:text-[#9CA3AF]">Create and manage your promotional offers</p>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#6B7280]">Total Offers</p>
              <p className="text-2xl font-bold text-[#111827] dark:text-white">{totalOffers}</p>
            </div>
            <div className="h-12 w-12 bg-[#EFF6FF] dark:bg-[#1E3A8A]/20 rounded-lg flex items-center justify-center">
              <Tag className="h-6 w-6 text-[#3B82F6]" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#6B7280]">Active Offers</p>
              <p className="text-2xl font-bold text-[#111827] dark:text-white">{activeOffers}</p>
            </div>
            <div className="h-12 w-12 bg-[#ECFDF5] dark:bg-[#14532D]/20 rounded-lg flex items-center justify-center">
              <Target className="h-6 w-6 text-[#10B981]" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#6B7280]">Expired</p>
              <p className="text-2xl font-bold text-[#111827] dark:text-white">{expiredOffers}</p>
            </div>
            <div className="h-12 w-12 bg-[#FEF2F2] dark:bg-[#7F1D1D]/20 rounded-lg flex items-center justify-center">
              <Calendar className="h-6 w-6 text-[#EF4444]" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#6B7280]">Avg. Discount</p>
              <p className="text-2xl font-bold text-[#111827] dark:text-white">{avgDiscount}%</p>
            </div>
            <div className="h-12 w-12 bg-[#FFFBEB] dark:bg-[#78350F]/20 rounded-lg flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-[#F59E0B]" />
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border p-6 mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[#9CA3AF]" />
              <input
                type="text"
                placeholder="Search offers..."
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                className="pl-10 pr-4 py-2 border rounded-lg bg-white dark:bg-[#262626] text-[#111827] placeholder-[#6B7280] focus:ring-2 focus:ring-[#3B82F6] w-full md:w-80"
              />
            </div>

            <div className="flex gap-2 items-center">
              <select
                value={filterStatus}
                onChange={(e) => { setFilterStatus(e.target.value); setCurrentPage(1); }}
                className="px-3 py-2 border rounded-lg bg-white dark:bg-[#262626] text-[#111827] focus:ring-2 focus:ring-[#3B82F6]"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          <button
            onClick={() => { setEditingOffer(null); setIsFormOpen(true); }}
            className="px-4 py-2 bg-gradient-to-b from-[#252525] to-[#0F0F0F] text-white rounded-lg flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Create Offer
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border overflow-hidden">
        {loading ? (
          <div className="p-8">
            <div className="animate-pulse space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="flex items-center space-x-4">
                  <div className="h-16 w-16 bg-[#F3F4F6] dark:bg-[#374151] rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-[#F3F4F6] dark:bg-[#374151] rounded w-1/4" />
                    <div className="h-4 bg-[#F3F4F6] dark:bg-[#374151] rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-[#F9FAFB] dark:bg-[#262626] border-b">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase">Offer</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase">Code</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase">Discount</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase">Valid Until</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-[#6B7280] uppercase">Status</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-[#6B7280] uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E4E7] dark:divide-[#333333]">
                  {paginatedOffers.map(o => (
                    <tr key={o._id} className="hover:bg-[#F9FAFB] dark:hover:bg-[#262626]">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <img
                            src={resolveImageUrl(o.bgImage)}
                            alt={o.title}
                            className="h-12 w-12 rounded-lg object-cover"
                          />
                          <div className="ml-4">
                            <div className="text-sm font-medium text-[#111827] dark:text-white">{o.title}</div>
                            <div className="text-sm text-[#6B7280]">{o.subtitle}</div>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#F3F4F6] dark:bg-[#374151] text-[#374151]">
                          {o.code}
                        </span>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-[#111827] dark:text-white">
                          {o.type === 'percentage' && `${o.discount}% OFF`}
                          {o.type === 'flat' && `₹${o.discount} OFF`}
                          {o.type === 'shipping' && 'Free Shipping'}
                        </div>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-sm text-[#6B7280]">
                        {o.validUntil ? new Date(o.validUntil).toLocaleDateString() : 'No expiry'}
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${o.isActive ? 'bg-[#ECFDF5] text-[#065F46]' : 'bg-[#FEF2F2] text-[#991B1B]'}`}>
                          {o.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          <button onClick={() => handleToggleActive(o._id)} title={o.isActive ? 'Deactivate' : 'Activate'} className="p-1 text-[#6B7280] hover:text-[#111827]">
                            {o.isActive ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>

                          <button onClick={() => { setEditingOffer(o); setIsFormOpen(true); }} title="Edit" className="p-1 text-[#6B7280] hover:text-[#3B82F6]">
                            <Edit3 className="h-4 w-4" />
                          </button>

                          <button onClick={() => handleDelete(o._id)} title="Delete" className="p-1 text-[#6B7280] hover:text-[#EF4444]">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {paginatedOffers.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center py-12">
                        <Tag className="mx-auto h-12 w-12 text-[#9CA3AF]" />
                        <h3 className="mt-2 text-sm font-medium text-[#111827] dark:text-white">No offers found</h3>
                        <p className="mt-1 text-sm text-[#6B7280]">Try adjusting your search or create a new offer</p>
                        <div className="mt-6">
                          <button onClick={() => { setEditingOffer(null); setIsFormOpen(true); }} className="inline-flex items-center px-4 py-2 bg-gradient-to-b from-[#252525] to-[#0F0F0F] text-white rounded-md">
                            <Plus className="h-4 w-4 mr-2" /> Create Offer
                          </button>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination bar */}
            <div className="px-4 py-3 flex items-center justify-between border-t bg-white dark:bg-[#1E1E1E]">
              <div className="flex items-center gap-4">
                <p className="text-sm text-[#6B7280]">Showing {(safeCurrentPage - 1) * pageSize + 1} to {Math.min(safeCurrentPage * pageSize, filteredOffers.length)} of {filteredOffers.length}</p>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  className={`px-3 py-1 rounded-md ${safeCurrentPage === 1 ? 'bg-gray-200 text-gray-500 cursor-not-allowed' : 'bg-white dark:bg-[#262626] border'}`}
                  disabled={safeCurrentPage === 1}
                >
                  Previous
                </button>

                {/* Page numbers (show up to 5 pages with ellipsis) */}
                <div className="flex items-center space-x-1">
                  {Array.from({ length: totalPages }).map((_, idx) => {
                    const page = idx + 1;
                    // simple pagination window logic: show nearby pages
                    const shouldShow = Math.abs(page - safeCurrentPage) <= 2 || page === 1 || page === totalPages;
                    if (!shouldShow) {
                      // show ellipsis only once for left and right gaps
                      const leftGap = page < safeCurrentPage && page > 1 && page === 2;
                      const rightGap = page > safeCurrentPage && page < totalPages && page === totalPages - 1;
                      // We don't want to render a gap placeholder here for every hidden page. So skip rendering.
                      return null;
                    }
                    return (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`px-3 py-1 rounded-md ${page === safeCurrentPage ? 'bg-[#111827] text-white' : 'bg-white dark:bg-[#262626] border text-[#111827]'}`}
                      >
                        {page}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  className={`px-3 py-1 rounded-md ${safeCurrentPage === totalPages ? 'bg-gray-200 text-gray-500 cursor-not-allowed' : 'bg-white dark:bg-[#262626] border'}`}
                  disabled={safeCurrentPage === totalPages}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Drawer Form */}
      <OfferFormDrawer
        offer={editingOffer}
        isOpen={isFormOpen}
        onCancel={() => { setIsFormOpen(false); setEditingOffer(null); }}
        onSubmit={handleSubmit}
      />
    </div>
  );
};

export default AdminOffers;