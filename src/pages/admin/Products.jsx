import React, { useState, useEffect, useCallback } from "react";
import { Plus, Edit, Trash2, X, Search } from "lucide-react";
import { toast } from "react-hot-toast";
import Drawer from "../../components/common/Drawer";
import { useAuth } from "../../context/AuthContext";
import { API_BASE_URL } from "../../utils/constants";
import ConfirmationModal from "../../components/common/ConfirmationModal";
import { resolveImageUrl } from "../../utils/helpers";
import PaginationBar from "../../components/common/PaginationBar";

const ProductForm = ({ product, onSubmit, onCancel }) => {
    const { getToken } = useAuth();
    const [allCategories, setAllCategories] = useState([]);
    const [subcategories, setSubcategories] = useState([]);
    const [formData, setFormData] = useState({
        name: product?.name || "",
        description: product?.description || "",
        price: product?.price || "",
        originalPrice: product?.originalPrice || 0,
        category: product?.category?._id || "",
        subcategory: product?.subcategory || "",
        // Comma separated inputs for sizes/colours; will be parsed on submit
        sizes: Array.isArray(product?.sizes) ? product.sizes.join(", ") : "",
        colours: Array.isArray(product?.colours) ? product.colours.join(", ") : "",
        stock: product?.stock || 0,
        inStock: product?.inStock !== undefined ? product.inStock : true,
        images: product?.images || [],
    });
    const [isUploading, setIsUploading] = useState(false);

    useEffect(() => {
        const fetchCats = async () => {
            const res = await fetch(
                `${API_BASE_URL}/categories?include_inactive=true`, // Fetch all categories for the dropdown
            );
            const data = await res.json();
            if (res.ok) setAllCategories(data.data || []);
        };
        fetchCats();
    }, []);

    useEffect(() => {
        const selectedCat = allCategories.find((c) => c._id === formData.category);
        setSubcategories(selectedCat?.subcategories || []);
    }, [formData.category, allCategories]);

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const handleImageUpload = async (e) => {
        const files = e.target.files;
        if (!files.length) return;

        const uploadData = new FormData();
        for (let i = 0; i < files.length; i++) {
            uploadData.append("images", files[i]); // Backend expects 'images'
        }
        setIsUploading(true);

        try {
            const token = getToken();
            const res = await fetch(`${API_BASE_URL}/upload/images`, {
                method: "POST",
                headers: { Authorization: `Bearer ${token}` },
                body: uploadData,
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Upload failed");

            // Support both Cloudinary (filePaths) and local (files[].filePath) responses
            const paths =
                Array.isArray(data?.filePaths) ? data.filePaths :
                    Array.isArray(data?.files) ? data.files.map(f => f.filePath || f.secure_url || f.url).filter(Boolean) :
                        (data?.filePath ? [data.filePath] : []);

            if (!paths.length) {
                throw new Error("Image path not found in server response.");
            }

            setFormData((prev) => ({
                ...prev,
                images: [...(prev.images || []), ...paths],
            }));
        } catch (err) {
            toast.error(err.message || "Image upload failed");
        } finally {
            setIsUploading(false);
        }
    };

    const removeImage = (imgUrl) => {
        setFormData((prev) => ({
            ...prev,
            images: prev.images.filter((img) => img !== imgUrl),
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const payload = {
            ...formData,
            sizes: Array.isArray(formData.sizes)
                ? formData.sizes
                : String(formData.sizes || '').split(',').map(v => v.trim()).filter(Boolean),
            colours: Array.isArray(formData.colours)
                ? formData.colours
                : String(formData.colours || '').split(',').map(v => v.trim()).filter(Boolean),
        };
        onSubmit(payload);
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-6 max-h-[70vh] overflow-y-auto"
        >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-sm font-medium text-[#2B2B2B] dark:text-white mb-2 font-inter">
                        Product Name
                    </label>
                    <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                        className="w-full h-11 px-4 rounded-lg border border-[#D9D9D9] dark:border-[#404040] bg-white dark:bg-[#262626] text-black dark:text-white font-inter text-sm transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-transparent hover:border-[#B0B0B0] dark:hover:border-[#505050]"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-[#2B2B2B] dark:text-white mb-2 font-inter">
                        Category
                    </label>
                    <select
                        name="category"
                        value={formData.category}
                        onChange={handleInputChange}
                        required
                        className="w-full h-11 px-4 rounded-lg border border-[#D9D9D9] dark:border-[#404040] bg-white dark:bg-[#262626] text-black dark:text-white font-inter text-sm transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-transparent hover:border-[#B0B0B0] dark:hover:border-[#505050]"
                    >
                        <option value="">Select Category</option>
                        {allCategories.map((cat) => (
                            <option key={cat._id} value={cat._id}>
                                {cat.name}
                            </option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-[#2B2B2B] dark:text-white mb-2 font-inter">
                        Subcategory
                    </label>
                    <select
                        name="subcategory"
                        value={formData.subcategory}
                        onChange={handleInputChange}
                        disabled={!subcategories.length}
                        className="w-full h-11 px-4 rounded-lg border border-[#D9D9D9] dark:border-[#404040] bg-white dark:bg-[#262626] text-black dark:text-white font-inter text-sm transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-transparent hover:border-[#B0B0B0] dark:hover:border-[#505050] disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <option value="">Select Subcategory</option>
                        {subcategories.map((sub) => (
                            <option key={sub} value={sub}>
                                {sub}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Sizes - Multi-select dropdown */}
                <div>
                    <label className="block text-sm font-medium text-[#2B2B2B] dark:text-white mb-2 font-inter">
                        Sizes
                    </label>
                    <select
                        multiple
                        value={Array.isArray(formData.sizes) ? formData.sizes : String(formData.sizes || '').split(',').map(s => s.trim()).filter(Boolean)}
                        onChange={(e) => {
                            const selected = Array.from(e.target.selectedOptions).map(o => o.value);
                            setFormData(prev => ({ ...prev, sizes: selected }));
                        }}
                        className="w-full px-3 py-2 rounded-lg border border-[#D9D9D9] dark:border-[#404040] bg-white dark:bg-[#262626] text-black dark:text-white font-inter text-sm transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-white"
                    >
                        {['S-36', 'M-38', 'L-40', 'XL-42', '2XL-44', '3XL-46', '4XL-48'].map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                        ))}
                    </select>
                    <p className="text-xs text-[#6F6F6F] mt-1">Hold Ctrl/Cmd to select multiple</p>
                </div>
                {/* Colours - Color picker (add color chips) */}
                <div>
                    <label className="block text-sm font-medium text-[#2B2B2B] dark:text-white mb-2 font-inter">
                        Colours
                    </label>
                    <div className="flex items-center gap-2 mb-2">
                        <input
                            type="color"
                            onChange={(e) => {
                                const val = e.target.value;
                                setFormData(prev => {
                                    const arr = Array.isArray(prev.colours) ? prev.colours : String(prev.colours || '').split(',').map(s => s.trim()).filter(Boolean);
                                    if (!arr.includes(val)) arr.push(val);
                                    return { ...prev, colours: arr };
                                });
                            }}
                            className="h-10 w-16 p-1 border rounded"
                            title="Pick a color and it will be added"
                        />
                        <button
                            type="button"
                            onClick={() => setFormData(prev => ({ ...prev, colours: [] }))}
                            className="px-3 py-2 text-xs rounded border"
                            title="Clear colours"
                        >
                            Clear
                        </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {(Array.isArray(formData.colours) ? formData.colours : String(formData.colours || '').split(',').map(s => s.trim()).filter(Boolean)).map((c) => (
                            <button
                                key={c}
                                type="button"
                                onClick={() => setFormData(prev => ({ ...prev, colours: (Array.isArray(prev.colours) ? prev.colours : String(prev.colours || '').split(',').map(s => s.trim()).filter(Boolean)).filter(x => x !== c) }))}
                                className="w-9 h-9 rounded-full border relative"
                                style={{ backgroundColor: c }}
                                title={c}
                            >
                                <span className="absolute -top-2 -right-2 w-5 h-5 bg-black text-white text-[10px] rounded-full flex items-center justify-center">x</span>
                            </button>
                        ))}
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-[#2B2B2B] dark:text-white mb-2 font-inter">
                        Price
                    </label>
                    <input
                        type="number"
                        name="price"
                        value={formData.price}
                        onChange={handleInputChange}
                        required
                        className="w-full h-11 px-4 rounded-lg border border-[#D9D9D9] dark:border-[#404040] bg-white dark:bg-[#262626] text-black dark:text-white font-inter text-sm transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-transparent hover:border-[#B0B0B0] dark:hover:border-[#505050]"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-[#2B2B2B] dark:text-white mb-2 font-inter">
                        Original Price (Optional)
                    </label>
                    <input
                        type="number"
                        name="originalPrice"
                        value={formData.originalPrice}
                        onChange={handleInputChange}
                        className="w-full h-11 px-4 rounded-lg border border-[#D9D9D9] dark:border-[#404040] bg-white dark:bg-[#262626] text-black dark:text-white font-inter text-sm transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-transparent hover:border-[#B0B0B0] dark:hover:border-[#505050]"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-[#2B2B2B] dark:text-white mb-2 font-inter">
                        Stock Quantity
                    </label>
                    <input
                        type="number"
                        name="stock"
                        value={formData.stock}
                        onChange={handleInputChange}
                        required
                        className="w-full h-11 px-4 rounded-lg border border-[#D9D9D9] dark:border-[#404040] bg-white dark:bg-[#262626] text-black dark:text-white font-inter text-sm transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-transparent hover:border-[#B0B0B0] dark:hover:border-[#505050]"
                    />
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-[#2B2B2B] dark:text-white mb-2 font-inter">
                    Description
                </label>
                <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    required
                    rows="4"
                    className="w-full p-4 rounded-lg border border-[#D9D9D9] dark:border-[#404040] bg-white dark:bg-[#262626] text-black dark:text-white font-inter text-sm transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-transparent hover:border-[#B0B0B0] dark:hover:border-[#505050] resize-none"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-[#2B2B2B] dark:text-white mb-2 font-inter">
                    Images
                </label>
                <div className="relative">
                    <input
                        type="file"
                        onChange={handleImageUpload}
                        accept="image/*"
                        multiple
                        className="w-full h-11 px-4 rounded-lg border border-[#D9D9D9] dark:border-[#404040] bg-white dark:bg-[#262626] text-black dark:text-white font-inter text-sm transition-all duration-150 hover:border-[#B0B0B0] dark:hover:border-[#505050] file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-[#F5F5F5] dark:file:bg-[#2A2A2A] file:text-black dark:file:text-white file:cursor-pointer file:transition-all file:duration-150 hover:file:bg-[#EEEEEE] dark:hover:file:bg-[#333333]"
                    />
                </div>
                {isUploading && (
                    <div className="flex items-center mt-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-black dark:border-white border-t-transparent mr-2"></div>
                        <p className="text-sm text-[#6F6F6F] dark:text-[#AAAAAA] font-inter">
                            Uploading...
                        </p>
                    </div>
                )}
                <div className="mt-4 flex flex-wrap gap-3">
                    {formData.images.map((img, index) => (
                        <div key={index} className="relative group">
                            <img
                                src={resolveImageUrl(img)}
                                alt="Preview"
                                className="h-20 w-20 object-cover rounded-lg border border-[#E6E6E6] dark:border-[#333333]"
                            />
                            <button
                                type="button"
                                onClick={() => removeImage(img)}
                                className="absolute -top-2 -right-2 w-6 h-6 bg-[#FF4B4B] text-white rounded-full flex items-center justify-center transition-all duration-150 hover:bg-[#FF3333] active:scale-95 opacity-0 group-hover:opacity-100"
                            >
                                <X className="h-3 w-3" />
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            <div className="flex items-center">
                <input
                    type="checkbox"
                    name="inStock"
                    checked={formData.inStock}
                    onChange={handleInputChange}
                    id="inStock"
                    className="h-4 w-4 rounded border-[#D9D9D9] dark:border-[#404040] text-black dark:text-white focus:ring-black dark:focus:ring-white"
                />
                <label
                    htmlFor="inStock"
                    className="ml-3 block text-sm font-medium text-[#2B2B2B] dark:text-white font-inter"
                >
                    Product is in stock
                </label>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-[#E6E6E6] dark:border-[#333333]">
                <button
                    type="submit"
                    className="flex-1 h-11 px-6 rounded-lg bg-gradient-to-b from-[#252525] to-[#0F0F0F] dark:from-[#FFFFFF] dark:to-[#E0E0E0] text-white dark:text-black font-semibold text-sm transition-all duration-150 hover:from-[#2d2d2d] hover:to-[#171717] dark:hover:from-[#F0F0F0] dark:hover:to-[#D0D0D0] active:from-[#1a1a1a] active:to-[#000000] dark:active:from-[#E0E0E0] dark:active:to-[#C0C0C0] active:scale-[0.98] font-inter"
                >
                    {product ? "Update Product" : "Create Product"}
                </button>
                <button
                    type="button"
                    onClick={onCancel}
                    className="flex-1 h-11 px-6 rounded-lg border border-[#D9D9D9] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#4B4B4B] dark:text-[#B0B0B0] font-semibold text-sm transition-all duration-150 hover:bg-[#F5F5F5] dark:hover:bg-[#2A2A2A] hover:border-[#B0B0B0] dark:hover:border-[#505050] active:bg-[#EEEEEE] dark:active:bg-[#333333] active:scale-[0.98] font-inter"
                >
                    Cancel
                </button>
            </div>
        </form>
    );
};

const AdminProducts = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [deleteTarget, setDeleteTarget] = useState(null); // Will be a single product ID
    const [isDeleting, setIsDeleting] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize] = useState(10);
    const { getToken } = useAuth();

    const fetchProducts = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const res = await fetch(`${API_BASE_URL}/products`);
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "Failed to fetch products");
            setProducts(data.data || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    useEffect(() => {
        const lowercasedQuery = searchQuery.toLowerCase();
        const filtered = products.filter(product =>
            product.name.toLowerCase().includes(lowercasedQuery) ||
            product.category?.name.toLowerCase().includes(lowercasedQuery) ||
            product.subcategory?.toLowerCase().includes(lowercasedQuery)
        );
        setFilteredProducts(filtered);
        setCurrentPage(1); // Reset to first page when search changes
    }, [searchQuery, products]);

    // Pagination logic
    const totalPages = Math.ceil(filteredProducts.length / pageSize);
    const paginatedProducts = filteredProducts.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    // Stats calculation
    const stats = {
        total: products.length,
        inStock: products.filter(p => p.inStock).length,
        outOfStock: products.filter(p => !p.inStock).length,
        totalValue: products.reduce((sum, p) => sum + (p.price * p.stock), 0)
    };

    const handleApiCall = async (url, method, body) => {
        try {
            const token = getToken();
            const res = await fetch(url, {
                method,
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                ...(body && { body: JSON.stringify(body) }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || "An error occurred");
            fetchProducts();
            return { success: true };
        } catch (err) {
            toast.error(err.message || "An error occurred");
            return { success: false };
        }
    };

    const handleSubmit = async (formData) => {
        const url = editingProduct
            ? `${API_BASE_URL}/products/${editingProduct._id}`
            : `${API_BASE_URL}/products`;
        const method = editingProduct ? "PUT" : "POST";

        const { success } = await handleApiCall(url, method, formData);
        if (success) {
            setIsModalOpen(false);
            setEditingProduct(null);
        }
    };

    const openDeleteConfirmation = (id) => {
        setDeleteTarget(id);
        setIsConfirmModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        setIsDeleting(true);
        // Single delete
        await handleApiCall(`${API_BASE_URL}/products/${deleteTarget}`, "DELETE");
        setIsDeleting(false);
        setIsConfirmModalOpen(false);
        setDeleteTarget(null);
        // fetchProducts is called inside handleApiCall, so the list will refresh.
    };

    const getSuggestions = () => {
        if (!searchQuery) return [];
        return products
            .filter(p => p.name.toLowerCase().startsWith(searchQuery.toLowerCase()))
            .slice(0, 5);
    };

    return (
        <div className="min-h-screen bg-[#F3F3F3] dark:bg-[#0A0A0A] p-4 md:p-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
                    <h1 className="text-3xl font-bold text-black dark:text-white font-sora">
                        Product Management
                    </h1>
                    <div className="flex flex-col sm:flex-row gap-3">
                        <button
                            onClick={() => {
                                setEditingProduct(null);
                                setIsModalOpen(true);
                            }}
                            className="flex items-center h-11 px-6 rounded-lg bg-gradient-to-b from-[#252525] to-[#0F0F0F] dark:from-[#FFFFFF] dark:to-[#E0E0E0] text-white dark:text-black font-semibold text-sm transition-all duration-150 hover:from-[#2d2d2d] hover:to-[#171717] dark:hover:from-[#F0F0F0] dark:hover:to-[#D0D0D0] active:from-[#1a1a1a] active:to-[#000000] dark:active:from-[#E0E0E0] dark:active:to-[#C0C0C0] active:scale-[0.98] font-inter w-full sm:w-auto justify-center"
                        >
                            <Plus className="h-5 w-5 mr-2" />
                            Create Product
                        </button>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white dark:bg-[#1E1E1E] rounded-lg shadow-md p-6 border border-[#E6E6E6] dark:border-[#333333]">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm font-medium text-[#6F6F6F] dark:text-[#AAAAAA] font-inter">Total Products</p>
                                <p className="text-2xl font-bold text-black dark:text-white mt-1 font-inter">{stats.total}</p>
                            </div>
                            <div className="p-3 rounded-full bg-blue-100 dark:bg-blue-900">
                                <Plus className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-[#1E1E1E] rounded-lg shadow-md p-6 border border-[#E6E6E6] dark:border-[#333333]">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm font-medium text-[#6F6F6F] dark:text-[#AAAAAA] font-inter">In Stock</p>
                                <p className="text-2xl font-bold text-black dark:text-white mt-1 font-inter">{stats.inStock}</p>
                            </div>
                            <div className="p-3 rounded-full bg-green-100 dark:bg-green-900">
                                <div className="h-6 w-6 bg-green-600 dark:bg-green-400 rounded-full"></div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-[#1E1E1E] rounded-lg shadow-md p-6 border border-[#E6E6E6] dark:border-[#333333]">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm font-medium text-[#6F6F6F] dark:text-[#AAAAAA] font-inter">Out of Stock</p>
                                <p className="text-2xl font-bold text-black dark:text-white mt-1 font-inter">{stats.outOfStock}</p>
                            </div>
                            <div className="p-3 rounded-full bg-red-100 dark:bg-red-900">
                                <div className="h-6 w-6 bg-red-600 dark:bg-red-400 rounded-full"></div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-[#1E1E1E] rounded-lg shadow-md p-6 border border-[#E6E6E6] dark:border-[#333333]">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm font-medium text-[#6F6F6F] dark:text-[#AAAAAA] font-inter">Total Value</p>
                                <p className="text-2xl font-bold text-black dark:text-white mt-1 font-inter">₹{stats.totalValue.toLocaleString()}</p>
                            </div>
                            <div className="p-3 rounded-full bg-purple-100 dark:bg-purple-900">
                                <div className="h-6 w-6 bg-purple-600 dark:bg-purple-400 rounded-full"></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Search and Actions */}
                <div className="mb-6 flex justify-between items-center">
                    <div className="relative w-full max-w-sm">
                        <input
                            type="text"
                            placeholder="Search by name, category..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full h-11 pl-10 pr-4 rounded-lg border border-[#D9D9D9] dark:border-[#404040] bg-white dark:bg-[#262626] text-black dark:text-white font-inter text-sm focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-white"
                        />
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-[#6F6F6F] dark:text-[#AAAAAA]" />
                    </div>
                </div>

                {/* Original Create Button - now moved up */}
                {/* <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
                    <button
                        onClick={() => {
                            setEditingProduct(null);
                            setIsModalOpen(true);
                        }}
                        className="flex items-center h-11 px-6 rounded-lg bg-gradient-to-b from-[#252525] to-[#0F0F0F] dark:from-[#FFFFFF] dark:to-[#E0E0E0] text-white dark:text-black font-semibold text-sm transition-all duration-150 hover:from-[#2d2d2d] hover:to-[#171717] dark:hover:from-[#F0F0F0] dark:hover:to-[#D0D0D0] active:from-[#1a1a1a] active:to-[#000000] dark:active:from-[#E0E0E0] dark:active:to-[#C0C0C0] active:scale-[0.98] font-inter w-full sm:w-auto justify-center"
                    >
                        <Plus className="h-5 w-5 mr-2" />
                        Create Product
                    </button>
                </div> */}

                {/* Error Message */}
                {error && (
                    <div className="mb-6 p-4 rounded-lg bg-[#FFEAEA] dark:bg-[rgba(255,102,102,0.15)] border border-[#F87171] dark:border-[#FF6666] text-[#DC2626] dark:text-[#FF6666] font-inter">
                        {error}
                    </div>
                )}

                {/* Loading State */}
                {loading && (
                    <div className="flex items-center justify-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-2 border-black dark:border-white border-t-transparent mr-3"></div>
                        <span className="text-black dark:text-white font-inter">
                            Loading products...
                        </span>
                    </div>
                )}

                {/* Products Table */}
                {!loading && (
                    <>
                        <div className="bg-white dark:bg-[#1E1E1E] rounded-xl border border-[#E6E6E6] dark:border-[#333333] overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="min-w-full">
                                    <thead className="bg-[#F5F5F5] dark:bg-[#2A2A2A]">
                                        <tr>
                                            <th className="px-6 py-4 text-left text-sm font-semibold text-[#2B2B2B] dark:text-white font-inter">
                                                Image
                                            </th>
                                            <th className="px-6 py-4 text-left text-sm font-semibold text-[#2B2B2B] dark:text-white font-inter">
                                                Name
                                            </th>
                                            <th className="px-6 py-4 text-left text-sm font-semibold text-[#2B2B2B] dark:text-white font-inter">
                                                Category
                                            </th>
                                            <th className="px-6 py-4 text-left text-sm font-semibold text-[#2B2B2B] dark:text-white font-inter">
                                                Price
                                            </th>
                                            <th className="px-6 py-4 text-left text-sm font-semibold text-[#2B2B2B] dark:text-white font-inter">
                                                Stock
                                            </th>
                                            <th className="px-6 py-4 text-left text-sm font-semibold text-[#2B2B2B] dark:text-white font-inter">
                                                Status
                                            </th>
                                            <th className="px-6 py-4 text-right text-sm font-semibold text-[#2B2B2B] dark:text-white font-inter">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#E6E6E6] dark:divide-[#333333]">
                                        {paginatedProducts.map((prod) => (
                                            <tr
                                                key={prod._id}
                                                className="transition-all duration-150 hover:bg-[#F9FAFB] dark:hover:bg-[#262626]"
                                            >
                                                <td className="px-6 py-4">
                                                    <img
                                                        src={resolveImageUrl(prod.images?.length ? prod.images[0] : "https://via.placeholder.com/40")}
                                                        alt={prod.name}
                                                        className="h-12 w-12 rounded-lg object-cover border border-[#E6E6E6] dark:border-[#333333]"
                                                    />
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="font-semibold text-[#111827] dark:text-white font-inter">
                                                        {prod.name}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="text-sm text-[#6F6F6F] dark:text-[#AAAAAA] font-inter">
                                                        {prod.category?.name || "N/A"}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="font-semibold text-[#111827] dark:text-white font-inter">
                                                        ₹{prod.price.toLocaleString()}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="text-[#111827] dark:text-white font-inter">
                                                        {prod.stock}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span
                                                        className={`px-3 py-1 text-xs font-medium rounded-full border ${prod.inStock
                                                            ? "border-[#22C55E] dark:border-[#40D677] bg-[#DCFCE7] dark:bg-[rgba(64,214,119,0.15)] text-[#16A34A] dark:text-[#40D677]"
                                                            : "border-[#F87171] dark:border-[#FF6666] bg-[#FFEAEA] dark:bg-[rgba(255,102,102,0.15)] text-[#DC2626] dark:text-[#FF6666]"
                                                            } font-inter`}
                                                    >
                                                        {prod.inStock ? "In Stock" : "Out of Stock"}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <button
                                                            onClick={() => {
                                                                setEditingProduct(prod);
                                                                setIsModalOpen(true);
                                                            }}
                                                            className="w-8 h-8 rounded-lg bg-[#F5F5F5] dark:bg-[#2A2A2A] flex items-center justify-center transition-all duration-150 hover:bg-[#EEEEEE] dark:hover:bg-[#333333] active:scale-95"
                                                            title="Edit"
                                                        >
                                                            <Edit className="h-4 w-4 text-[#4B4B4B] dark:text-[#B0B0B0]" />
                                                        </button>
                                                        <button
                                                            onClick={() => openDeleteConfirmation(prod._id)}
                                                            className="w-8 h-8 rounded-lg bg-[#FFEAEA] dark:bg-[rgba(255,102,102,0.15)] flex items-center justify-center transition-all duration-150 hover:bg-[#FFDDDD] dark:hover:bg-[rgba(255,102,102,0.25)] active:scale-95"
                                                            title="Delete"
                                                        >
                                                            <Trash2 className="h-4 w-4 text-[#DC2626] dark:text-[#FF6666]" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Empty State */}
                            {!loading && filteredProducts.length === 0 && (
                                <div className="py-12 text-center">
                                    <div className="text-[#6F6F6F] dark:text-[#AAAAAA] font-inter">
                                        No products found. Create your first product to get started.
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Pagination Footer */}
                        {filteredProducts.length > 0 && (
                            <div className="bg-white dark:bg-[#1E1E1E] px-6 py-4 border-t border-[#E6E6E6] dark:border-[#333333]">
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                    <div className="text-sm text-[#6F6F6F] dark:text-[#AAAAAA] font-inter">
                                        Showing {Math.min((currentPage - 1) * pageSize + 1, filteredProducts.length)} to {Math.min(currentPage * pageSize, filteredProducts.length)} of {filteredProducts.length} products
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                                            disabled={currentPage === 1}
                                            className="px-3 py-1 text-sm border border-[#D9D9D9] dark:border-[#404040] rounded-md bg-white dark:bg-[#262626] text-[#4B4B4B] dark:text-[#B0B0B0] disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#F5F5F5] dark:hover:bg-[#2A2A2A] font-inter"
                                        >
                                            Previous
                                        </button>

                                        <div className="flex items-center gap-1">
                                            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                                const pageNum = Math.max(1, Math.min(totalPages - 4, currentPage - 2)) + i;
                                                if (pageNum > totalPages) return null;
                                                return (
                                                    <button
                                                        key={pageNum}
                                                        onClick={() => setCurrentPage(pageNum)}
                                                        className={`px-3 py-1 text-sm rounded-md font-inter ${currentPage === pageNum
                                                            ? 'bg-blue-600 text-white'
                                                            : 'border border-[#D9D9D9] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#4B4B4B] dark:text-[#B0B0B0] hover:bg-[#F5F5F5] dark:hover:bg-[#2A2A2A]'
                                                            }`}
                                                    >
                                                        {pageNum}
                                                    </button>
                                                );
                                            })}
                                        </div>

                                        <button
                                            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                                            disabled={currentPage === totalPages}
                                            className="px-3 py-1 text-sm border border-[#D9D9D9] dark:border-[#404040] rounded-md bg-white dark:bg-[#262626] text-[#4B4B4B] dark:text-[#B0B0B0] disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#F5F5F5] dark:hover:bg-[#2A2A2A] font-inter"
                                        >
                                            Next
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </>
                )}

                {/* Drawer for Create/Edit Product */}
                <Drawer
                    isOpen={isModalOpen}
                    onClose={() => {
                        setIsModalOpen(false);
                        setEditingProduct(null);
                    }}
                    title={editingProduct ? "Edit Product" : "Create New Product"}
                    size="3xl"
                >
                    <ProductForm
                        product={editingProduct}
                        onSubmit={handleSubmit}
                        onCancel={() => {
                            setIsModalOpen(false);
                            setEditingProduct(null);
                        }}
                    />
                </Drawer>
            </div>

            <ConfirmationModal
                isOpen={isConfirmModalOpen}
                onClose={() => setIsConfirmModalOpen(false)}
                onConfirm={handleConfirmDelete}
                title="Confirm Deletion"
                message={`Are you sure you want to delete this product? This action cannot be undone.`}
                confirmText="Delete"
                loading={isDeleting}
            />

            {/* Fonts */}
            <style jsx global>{`
              @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600&family=Sora:wght@400;600;700&family=Open+Sans:wght@400;600&family=JetBrains+Mono:wght@700&family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,500;12..96,600;12..96,700&family=Montserrat:wght@300;400;500;600;700&family=Poppins:wght@600&display=swap');
              
              .font-inter { font-family: 'Inter', sans-serif; }
              .font-plus-jakarta { font-family: 'Plus Jakarta Sans', sans-serif; }
              .font-sora { font-family: 'Sora', sans-serif; }
              .font-opensans { font-family: 'Open Sans', sans-serif; }
              .font-jetbrains { font-family: 'JetBrains Mono', monospace; }
              .font-bricolage { font-family: 'Bricolage Grotesque', sans-serif; }
              .font-montserrat { font-family: 'Montserrat', sans-serif; }
              .font-poppins { font-family: 'Poppins', sans-serif; }
            `}</style>
        </div>
    );
};

export default AdminProducts;