import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Edit3, Trash2, Eye, EyeOff, Search, Upload, X, Link as LinkIcon, Image as ImageIcon, CheckSquare, Square } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { API_BASE_URL } from '../../utils/constants';
import { useAuth } from '../../context/AuthContext';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import { resolveImageUrl } from '../../utils/helpers';

const BannerFormDrawer = ({ banner, onSubmit, onCancel, isOpen }) => {
    const { getToken } = useAuth();
    const isEditing = !!banner;

    const [formData, setFormData] = useState({
        title: banner?.title || '',
        subtitle: banner?.subtitle || '',
        link: banner?.link || '',
        cta: banner?.cta || 'Shop Now',
        image: banner?.image || '',
        isActive: banner?.isActive !== undefined ? banner.isActive : true,
    });
    const [allCategories, setAllCategories] = useState([]);
    const [selectedCategoryId, setSelectedCategoryId] = useState('');
    const [subcategories, setSubcategories] = useState([]);
    const [selectedSubcategory, setSelectedSubcategory] = useState('');
    const [isUploading, setIsUploading] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setFormData({
                title: banner?.title || '',
                subtitle: banner?.subtitle || '',
                link: banner?.link || '',
                cta: banner?.cta || 'Shop Now',
                image: banner?.image || '',
                isActive: banner?.isActive !== undefined ? banner.isActive : true,
            });
            // Reset category selectors
            setSelectedCategoryId('');
            setSelectedSubcategory('');
            setSubcategories([]);
        }
    }, [banner, isOpen]);

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    };

    useEffect(() => {
        const fetchCats = async () => {
            try {
                const res = await fetch(`${API_BASE_URL}/categories?include_inactive=true&limit=1000`);
                const data = await res.json();
                if (res.ok) setAllCategories(data.data || []);
            } catch (err) {
                console.error("Failed to fetch categories", err);
            }
        };
        fetchCats();
    }, []);

    const handleCategoryChange = (e) => {
        const catId = e.target.value;
        setSelectedCategoryId(catId);
        setSelectedSubcategory('');
        if (catId) {
            const selectedCat = allCategories.find(c => c._id === catId);
            if (selectedCat) {
                setSubcategories(selectedCat.subcategories || []);
                setFormData(prev => ({ ...prev, link: `/category/${selectedCat._id}` }));
            } else {
                setSubcategories([]);
                setFormData(prev => ({ ...prev, link: '' }));
            }
        } else {
            setSubcategories([]);
            setFormData(prev => ({ ...prev, link: '' })); // Clear link if no category
        }
    };

    const handleSubcategoryChange = (e) => {
        const subcat = e.target.value;
        setSelectedSubcategory(subcat);
        const selectedCat = allCategories.find(c => c._id === selectedCategoryId);
        if (!selectedCat) {
            setFormData(prev => ({ ...prev, link: '' }));
            return;
        }
        const base = `/category/${selectedCat._id}`;
        if (subcat) {
            const link = `${base}?subcategory=${encodeURIComponent(subcat.toLowerCase())}`;
            setFormData(prev => ({ ...prev, link }));
        } else {
            setFormData(prev => ({ ...prev, link: base }));
        }
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setIsUploading(true);
        const toastId = toast.loading('Uploading image...');
        const uploadData = new FormData();
        uploadData.append('image', file);

        try {
            const token = getToken();
            const res = await fetch(`${API_BASE_URL}/upload/image`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` },
                body: uploadData,
            });

            // First, check if the request was successful to avoid JSON parsing errors on HTML responses.
            if (!res.ok) {
                let errorMessage = `Image upload failed with status: ${res.status}`;
                // Try to parse a JSON error response from the server.
                try {
                    const errorData = await res.json();
                    errorMessage = errorData.message || errorMessage;
                } catch (e) {
                    // If the response is not JSON, it's likely an HTML error page.
                    console.error("Server returned a non-JSON response. This is likely a server error or misconfiguration.");
                }
                throw new Error(errorMessage);
            }

            // If the response is OK, we can safely parse it as JSON.
            const data = await res.json();
            const imagePath = data.filePath || data.data?.filePath || data.data?.secure_url;
            if (!imagePath) throw new Error('Image path not found in server response.');

            setFormData(prev => ({ ...prev, image: imagePath }));
            toast.success('Image uploaded successfully!', { id: toastId });
        } catch (err) {
            toast.error(err.message || 'Image upload failed', { id: toastId });
        } finally {
            setIsUploading(false);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.image) {
            toast.error('Please upload a banner image.');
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
                                {isEditing ? 'Edit Banner' : 'Create New Banner'}
                            </h2>
                            <button onClick={onCancel} className="rounded-lg p-2 text-[#6B7280] hover:bg-[#F3F4F6] dark:hover:bg-[#2A2A2A]">
                                <X size={20} />
                            </button>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-6">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div><label className="block text-sm font-medium text-[#374151] dark:text-[#D1D5DB] mb-2">Title</label><input type="text" name="title" value={formData.title} onChange={handleInputChange} required className="w-full px-3 py-2 border border-[#D1D5DB] rounded-lg bg-white dark:bg-[#262626] text-[#111827] dark:text-white focus:ring-2 focus:ring-[#3B82F6]" /></div>
                            <div><label className="block text-sm font-medium text-[#374151] dark:text-[#D1D5DB] mb-2">Subtitle</label><input type="text" name="subtitle" value={formData.subtitle} onChange={handleInputChange} required className="w-full px-3 py-2 border border-[#D1D5DB] rounded-lg bg-white dark:bg-[#262626] text-[#111827] dark:text-white focus:ring-2 focus:ring-[#3B82F6]" /></div>
                            <div><label className="block text-sm font-medium text-[#374151] dark:text-[#D1D5DB] mb-2">CTA Button Text</label><input type="text" name="cta" value={formData.cta} onChange={handleInputChange} required className="w-full px-3 py-2 border border-[#D1D5DB] rounded-lg bg-white dark:bg-[#262626] text-[#111827] dark:text-white focus:ring-2 focus:ring-[#3B82F6]" /></div>
                            <div>
                                <label className="block text-sm font-medium text-[#374151] dark:text-[#D1D5DB] mb-2">Link to Category</label>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <select value={selectedCategoryId} onChange={handleCategoryChange} className="w-full px-3 py-2 border border-[#D1D5DB] rounded-lg bg-white dark:bg-[#262626] text-[#111827] dark:text-white focus:ring-2 focus:ring-[#3B82F6]">
                                        <option value="">Select a Category</option>
                                        {allCategories.map(cat => <option key={cat._id} value={cat._id}>{cat.name}</option>)}
                                    </select>
                                    <select value={selectedSubcategory} onChange={handleSubcategoryChange} className="w-full px-3 py-2 border border-[#D1D5DB] rounded-lg bg-white dark:bg-[#262626] text-[#111827] dark:text-white focus:ring-2 focus:ring-[#3B82F6]" disabled={!subcategories.length}>
                                        <option value="">Select a Subcategory (Optional)</option>
                                        {subcategories.map(sub => <option key={sub} value={sub}>{sub}</option>)}
                                    </select>
                                </div>
                                {formData.link && (
                                    <p className="text-xs text-gray-500 mt-2">Generated Link: <a href={formData.link} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">{formData.link} <LinkIcon className="inline h-3 w-3" /></a></p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-[#374151] dark:text-[#D1D5DB] mb-2">Background Image</label>
                                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed rounded-lg bg-[#F9FAFB] dark:bg-[#262626]">
                                    <div className="space-y-1 text-center">
                                        <Upload className="mx-auto h-10 w-10 text-[#9CA3AF]" />
                                        <div className="flex text-sm text-[#6B7280] justify-center items-center">
                                            <label className="relative cursor-pointer rounded-md font-medium text-[#3B82F6] hover:text-[#2563EB]">
                                                <span>{isUploading ? 'Uploading...' : 'Upload a file'}</span>
                                                <input type="file" accept="image/*" onChange={handleImageUpload} className="sr-only" disabled={isUploading} />
                                            </label>
                                        </div>
                                        <p className="text-xs text-[#9CA3AF]">PNG, JPG, WEBP up to 10MB</p>
                                    </div>
                                </div>
                                {formData.image && <img src={resolveImageUrl(formData.image)} alt="Preview" className="h-24 w-full object-cover rounded-md border mt-4" />}
                            </div>
                            <div className="flex items-center">
                                <input type="checkbox" name="isActive" id="isActive" checked={formData.isActive} onChange={handleInputChange} className="h-4 w-4 text-[#3B82F6] border-[#D1D5DB] rounded focus:ring-[#3B82F6]" />
                                <label htmlFor="isActive" className="ml-2 text-sm text-[#374151] dark:text-white">Banner is active</label>
                            </div>
                        </form>
                    </div>
                    <div className="border-t border-[#E4E4E7] px-6 py-4">
                        <div className="flex justify-end space-x-3">
                            <button type="button" onClick={onCancel} className="px-4 py-2 text-sm font-medium text-[#374151] bg-white border border-[#D1D5DB] rounded-lg hover:bg-[#F9FAFB]">Cancel</button>
                            <button type="button" onClick={handleSubmit} className="px-4 py-2 text-sm font-medium text-white rounded-lg bg-gradient-to-b from-[#252525] to-[#0F0F0F] hover:from-[#2d2d2d]">{banner ? 'Update Banner' : 'Create Banner'}</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const AdminBanners = () => {
    const [banners, setBanners] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingBanner, setEditingBanner] = useState(null);
    const { getToken } = useAuth();

    const fetchBanners = useCallback(async () => {
        setLoading(true);
        try {
            const token = getToken();
            const res = await fetch(`${API_BASE_URL}/banners`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (res.ok) {
                setBanners(data.data || []);
            } else { throw new Error(data.message || 'Failed to fetch banners'); }
        } catch (err) {
            console.error(err);
            toast.error(err.message || 'Failed to fetch banners');
        } finally {
            setLoading(false);
        }
    }, [getToken]);

    useEffect(() => { fetchBanners(); }, [fetchBanners]);

    const handleApiCall = async (url, method, body, action) => {
        const toastId = toast.loading(action || 'Processing...');
        try {
            const token = getToken();

            const headers = { Authorization: `Bearer ${token}` };
            const options = { method, headers };

            if (body !== null && body !== undefined) {
                headers['Content-Type'] = 'application/json';
                options.body = JSON.stringify(body);
            }

            const res = await fetch(url, options);

            // If there's no content, avoid parsing JSON
            const isJson = res.headers.get('content-type')?.includes('application/json');
            const data = isJson ? await res.json() : {};

            if (!res.ok) throw new Error(data.message || `Request failed (${res.status})`);
            toast.success(data.message || 'Action successful!', { id: toastId });
            fetchBanners();
            return { success: true };
        } catch (err) {
            toast.error(err.message || 'Request failed', { id: toastId });
            return { success: false };
        }
    };

    const handleSubmit = async (formData) => {
        const url = editingBanner ? `${API_BASE_URL}/banners/${editingBanner._id}` : `${API_BASE_URL}/banners`;
        const method = editingBanner ? 'PUT' : 'POST';
        const action = editingBanner ? 'Updating banner...' : 'Creating banner...';
        const { success } = await handleApiCall(url, method, formData, action);
        if (success) {
            setIsFormOpen(false);
            setEditingBanner(null);
        }
    };

    const [confirmOpen, setConfirmOpen] = useState(false);
    const [confirmTargetId, setConfirmTargetId] = useState(null);
    const [confirmLoading, setConfirmLoading] = useState(false);

    const handleDelete = (id) => {
        setConfirmTargetId(id);
        setConfirmOpen(true);
    };

    const confirmDelete = async () => {
        if (!confirmTargetId) return;
        setConfirmLoading(true);
        await handleApiCall(`${API_BASE_URL}/banners/${confirmTargetId}`, 'DELETE', undefined, 'Deleting banner...');
        setConfirmLoading(false);
        setConfirmOpen(false);
        setConfirmTargetId(null);
    };

    const handleToggleActive = (id) => {
        handleApiCall(`${API_BASE_URL}/banners/${id}/toggle-active`, 'PATCH', null, 'Updating status...');
    };

    const totalBanners = banners.length;
    const activeBanners = banners.filter(b => b.isActive).length;

    return (
        <div className="min-h-screen bg-[#F3F3F3] dark:bg-[#0A0A0A] p-6 md:p-8">
            <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-[#111827] dark:text-white mb-2">Banner Management</h1>
                    <p className="text-[#6B7280] dark:text-[#9CA3AF]">Manage your website's promotional banners</p>
                </div>
                <button
                    onClick={() => { setEditingBanner(null); setIsFormOpen(true); }}
                    className="px-4 py-2 bg-gradient-to-b from-[#252525] to-[#0F0F0F] text-white rounded-lg flex items-center gap-2 self-start md:self-center"
                >
                    <Plus className="h-4 w-4" /> Create Banner
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-[#6B7280]">Total Banners</p>
                            <p className="text-2xl font-bold text-[#111827] dark:text-white">{totalBanners}</p>
                        </div>
                        <div className="h-12 w-12 bg-[#EFF6FF] dark:bg-[#1E3A8A]/20 rounded-lg flex items-center justify-center">
                            <ImageIcon className="h-6 w-6 text-[#3B82F6]" />
                        </div>
                    </div>
                </div>
                <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-[#6B7280]">Active Banners</p>
                            <p className="text-2xl font-bold text-[#111827] dark:text-white">{activeBanners}</p>
                        </div>
                        <div className="h-12 w-12 bg-[#ECFDF5] dark:bg-[#14532D]/20 rounded-lg flex items-center justify-center">
                            <CheckSquare className="h-6 w-6 text-[#10B981]" />
                        </div>
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="text-center p-8">Loading banners...</div>
            ) : banners.length === 0 ? (
                <div className="text-center py-16 bg-white dark:bg-[#1E1E1E] rounded-xl border">
                    <ImageIcon className="mx-auto h-12 w-12 text-[#9CA3AF]" />
                    <h3 className="mt-2 text-sm font-medium text-[#111827] dark:text-white">No banners found</h3>
                    <p className="mt-1 text-sm text-[#6B7280]">Get started by creating your first banner.</p>
                    <div className="mt-6">
                        <button onClick={() => { setEditingBanner(null); setIsFormOpen(true); }} className="inline-flex items-center px-4 py-2 bg-gradient-to-b from-[#252525] to-[#0F0F0F] text-white rounded-md">
                            <Plus className="h-4 w-4 mr-2" /> Create Banner
                        </button>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {banners.map(b => (
                        <div key={b._id} className="bg-white dark:bg-[#1E1E1E] rounded-xl border overflow-hidden group">
                            <div className="relative h-48">
                                <img src={resolveImageUrl(b.image)} alt={b.title} className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-end p-4">
                                    <h3 className="font-bold text-xl text-white">{b.title}</h3>
                                    <p className="text-md text-gray-200">{b.subtitle}</p>
                                </div>
                                <div className="absolute top-2 right-2 flex items-center gap-2">
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${b.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                        {b.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </div>
                            </div>
                            <div className="p-4 flex items-center justify-between">
                                {b.link ? (
                                    <a href={b.link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-blue-500 hover:underline truncate">
                                        <LinkIcon size={14} />
                                        <span className="truncate">{b.link}</span>
                                    </a>
                                ) : <div />}
                                <div className="flex items-center justify-end space-x-1">
                                    <button onClick={() => handleToggleActive(b._id)} title={b.isActive ? 'Deactivate' : 'Activate'} className="p-2 rounded-md text-[#6B7280] hover:bg-gray-100 dark:hover:bg-gray-700">
                                        {b.isActive ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </button>
                                    <button onClick={() => { setEditingBanner(b); setIsFormOpen(true); }} title="Edit" className="p-2 rounded-md text-[#6B7280] hover:bg-gray-100 dark:hover:bg-gray-700">
                                        <Edit3 className="h-4 w-4" />
                                    </button>
                                    <button onClick={() => handleDelete(b._id)} title="Delete" className="p-2 rounded-md text-[#6B7280] hover:bg-red-100 dark:hover:bg-red-900/30 hover:text-red-600">
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <BannerFormDrawer
                banner={editingBanner}
                isOpen={isFormOpen}
                onCancel={() => { setIsFormOpen(false); setEditingBanner(null); }}
                onSubmit={handleSubmit}
            />

            <ConfirmationModal
                isOpen={confirmOpen}
                onClose={() => { if (!confirmLoading) { setConfirmOpen(false); setConfirmTargetId(null); } }}
                onConfirm={confirmDelete}
                title="Delete Banner"
                message="Are you sure you want to delete this banner? This action cannot be undone."
                confirmText="Delete"
                loading={confirmLoading}
            />
        </div>
    );
};

export default AdminBanners;