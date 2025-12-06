import React, { useState, useEffect, useCallback } from "react";
import { Plus, Edit, Trash2, Eye, EyeOff, X } from "lucide-react";
import { toast } from "react-hot-toast";
import Drawer from "../../components/common/Drawer";
import ConfirmationModal from "../../components/common/ConfirmationModal";
import PaginationBar from "../../components/common/PaginationBar";
import { useAuth } from "../../context/AuthContext";
import { API_BASE_URL } from "../../utils/constants";
import { resolveImageUrl } from "../../utils/helpers";

const CategoryForm = ({ category, onSubmit, onCancel }) => {
  const { getToken } = useAuth();
  const [formData, setFormData] = useState({
    name: category?.name || "",
    subcategories: Array.isArray(category?.subcategories)
      ? category.subcategories.join(", ")
      : "",
    image: category?.image || "",
  });
  const [isUploading, setIsUploading] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const uploadData = new FormData();
    uploadData.append("image", file);
    setIsUploading(true);

    try {
      const token = getToken();
      const res = await fetch(`${API_BASE_URL}/upload/image`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: uploadData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Upload failed");
      setFormData((prev) => ({ ...prev, image: data.filePath }));
    } catch (err) {
      toast.error(err.message || "Image upload failed");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-[#2B2B2B] dark:text-white mb-2 font-inter">
          Category Name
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
          Subcategories (comma-separated)
        </label>
        <input
          type="text"
          name="subcategories"
          value={formData.subcategories}
          onChange={handleInputChange}
          className="w-full h-11 px-4 rounded-lg border border-[#D9D9D9] dark:border-[#404040] bg-white dark:bg-[#262626] text-black dark:text-white font-inter text-sm transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-transparent hover:border-[#B0B0B0] dark:hover:border-[#505050]"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-[#2B2B2B] dark:text-white mb-2 font-inter">
          Image
        </label>
        <input
          type="file"
          onChange={handleImageUpload}
          accept="image/*"
          className="w-full h-11 px-4 rounded-lg border border-[#D9D9D9] dark:border-[#404040] bg-white dark:bg-[#262626] text-black dark:text-white font-inter text-sm transition-all duration-150 hover:border-[#B0B0B0] dark:hover:border-[#505050] file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-[#F5F5F5] dark:file:bg-[#2A2A2A] file:text-black dark:file:text-white file:cursor-pointer file:transition-all file:duration-150 hover:file:bg-[#EEEEEE] dark:hover:file:bg-[#333333]"
        />
        {isUploading && (
          <div className="flex items-center mt-2">
            <div className="animate-spin rounded-full h-4 w-4 border-2 border-black dark:border-white border-t-transparent mr-2"></div>
            <p className="text-sm text-[#6F6F6F] dark:text-[#AAAAAA] font-inter">
              Uploading...
            </p>
          </div>
        )}
        {formData.image && (
          <div className="mt-4">
            <img
              src={resolveImageUrl(formData.image)}
              alt="Preview"
              className="h-20 w-20 object-cover rounded-lg border border-[#E6E6E6] dark:border-[#333333]"
            />
          </div>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-[#E6E6E6] dark:border-[#333333]">
        <button
          type="submit"
          className="flex-1 h-11 px-6 rounded-lg bg-gradient-to-b from-[#252525] to-[#0F0F0F] dark:from-[#FFFFFF] dark:to-[#E0E0E0] text-white dark:text-black font-semibold text-sm transition-all duration-150 hover:from-[#2d2d2d] hover:to-[#171717] dark:hover:from-[#F0F0F0] dark:hover:to-[#D0D0D0] active:from-[#1a1a1a] active:to-[#000000] dark:active:from-[#E0E0E0] dark:active:to-[#C0C0C0] active:scale-[0.98] font-inter"
        >
          {category ? "Update Category" : "Create Category"}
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

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const { getToken } = useAuth();

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE_URL}/categories?include_inactive=true`);
      const data = await res.json();
      if (!res.ok)
        throw new Error(data.message || "Failed to fetch categories");
      setCategories(data.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // Pagination logic
  const totalPages = Math.ceil(categories.length / pageSize);
  const paginatedCategories = categories.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // Stats calculation
  const stats = {
    total: categories.length,
    active: categories.filter(c => c.isActive).length,
    inactive: categories.filter(c => !c.isActive).length,
    totalSubcategories: categories.reduce((sum, c) => sum + (c.subcategories?.length || 0), 0)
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
      fetchCategories(); // Refresh list
      return { success: true };
    } catch (err) {
      toast.error(err.message || "An error occurred");
      return { success: false };
    }
  };

  const handleSubmit = async (formData) => {
    const url = editingCategory
      ? `${API_BASE_URL}/categories/${editingCategory._id}`
      : `${API_BASE_URL}/categories`;
    const method = editingCategory ? "PUT" : "POST";

    const { success } = await handleApiCall(url, method, formData);
    if (success) {
      setIsModalOpen(false);
      setEditingCategory(null);
    }
  };

  const openDeleteConfirmation = (id) => {
    setDeleteTarget(id);
    setIsConfirmModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    await handleApiCall(`${API_BASE_URL}/categories/${deleteTarget}`, "DELETE");
    setIsDeleting(false);
    setIsConfirmModalOpen(false);
    setDeleteTarget(null);
    toast.success("Category deleted successfully.");
  };

  const handleToggleActive = async (id) => {
    await handleApiCall(
      `${API_BASE_URL}/categories/${id}/toggle-active`,
      "PATCH",
    );
  };

  return (
    <div className="min-h-screen bg-[#F3F3F3] dark:bg-[#0A0A0A] p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-black dark:text-white font-sora">
              Category Management
            </h1>
          </div>
          <button
            onClick={() => {
              setEditingCategory(null);
              setIsModalOpen(true);
            }}
            className="flex items-center h-11 px-6 rounded-lg bg-gradient-to-b from-[#252525] to-[#0F0F0F] dark:from-[#FFFFFF] dark:to-[#E0E0E0] text-white dark:text-black font-semibold text-sm transition-all duration-150 hover:from-[#2d2d2d] hover:to-[#171717] dark:hover:from-[#F0F0F0] dark:hover:to-[#D0D0D0] active:from-[#1a1a1a] active:to-[#000000] dark:active:from-[#E0E0E0] dark:active:to-[#C0C0C0] active:scale-[0.98] font-inter w-full sm:w-auto justify-center"
          >
            <Plus className="h-5 w-5 mr-2" />
            Create Category
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white dark:bg-[#1E1E1E] rounded-lg shadow-md p-6 border border-[#E6E6E6] dark:border-[#333333]">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-[#6F6F6F] dark:text-[#AAAAAA] font-inter">Total Categories</p>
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
                <p className="text-sm font-medium text-[#6F6F6F] dark:text-[#AAAAAA] font-inter">Active Categories</p>
                <p className="text-2xl font-bold text-black dark:text-white mt-1 font-inter">{stats.active}</p>
              </div>
              <div className="p-3 rounded-full bg-green-100 dark:bg-green-900">
                <Eye className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#1E1E1E] rounded-lg shadow-md p-6 border border-[#E6E6E6] dark:border-[#333333]">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-[#6F6F6F] dark:text-[#AAAAAA] font-inter">Hidden Categories</p>
                <p className="text-2xl font-bold text-black dark:text-white mt-1 font-inter">{stats.inactive}</p>
              </div>
              <div className="p-3 rounded-full bg-red-100 dark:bg-red-900">
                <EyeOff className="h-6 w-6 text-red-600 dark:text-red-400" />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#1E1E1E] rounded-lg shadow-md p-6 border border-[#E6E6E6] dark:border-[#333333]">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-[#6F6F6F] dark:text-[#AAAAAA] font-inter">Total Subcategories</p>
                <p className="text-2xl font-bold text-black dark:text-white mt-1 font-inter">{stats.totalSubcategories}</p>
              </div>
              <div className="p-3 rounded-full bg-purple-100 dark:bg-purple-900">
                <div className="h-6 w-6 bg-purple-600 dark:bg-purple-400 rounded-full"></div>
              </div>
            </div>
          </div>
        </div>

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
              Loading categories...
            </span>
          </div>
        )}

        {/* Categories Table */}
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
                        Subcategories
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
                    {paginatedCategories.map((cat) => (
                      <tr
                        key={cat._id}
                        className="transition-all duration-150 hover:bg-[#F9FAFB] dark:hover:bg-[#262626]"
                      >
                        <td className="px-6 py-4">
                          {cat.image ? (
                            <img
                              src={resolveImageUrl(cat.image)}
                              alt={cat.name}
                              className="h-12 w-12 rounded-lg object-cover border border-[#E6E6E6] dark:border-[#333333]"
                            />
                          ) : (
                            <div className="h-12 w-12 rounded-lg bg-[#F5F5F5] dark:bg-[#2A2A2A] border border-[#E6E6E6] dark:border-[#333333]"></div>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-semibold text-[#111827] dark:text-white font-inter">
                            {cat.name}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-[#6F6F6F] dark:text-[#AAAAAA] font-inter max-w-xs truncate">
                            {cat.subcategories.join(", ")}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`px-3 py-1 text-xs font-medium rounded-full border ${cat.isActive
                              ? "border-[#22C55E] dark:border-[#40D677] bg-[#DCFCE7] dark:bg-[rgba(64,214,119,0.15)] text-[#16A34A] dark:text-[#40D677]"
                              : "border-[#F87171] dark:border-[#FF6666] bg-[#FFEAEA] dark:bg-[rgba(255,102,102,0.15)] text-[#DC2626] dark:text-[#FF6666]"
                              } font-inter`}
                          >
                            {cat.isActive ? "Active" : "Hidden"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleToggleActive(cat._id)}
                              className="w-8 h-8 rounded-lg bg-[#F5F5F5] dark:bg-[#2A2A2A] flex items-center justify-center transition-all duration-150 hover:bg-[#EEEEEE] dark:hover:bg-[#333333] active:scale-95"
                              title={cat.isActive ? "Hide" : "Show"}
                            >
                              {cat.isActive ? (
                                <EyeOff className="h-4 w-4 text-[#4B4B4B] dark:text-[#B0B0B0]" />
                              ) : (
                                <Eye className="h-4 w-4 text-[#4B4B4B] dark:text-[#B0B0B0]" />
                              )}
                            </button>
                            <button
                              onClick={() => {
                                setEditingCategory(cat);
                                setIsModalOpen(true);
                              }}
                              className="w-8 h-8 rounded-lg bg-[#F5F5F5] dark:bg-[#2A2A2A] flex items-center justify-center transition-all duration-150 hover:bg-[#EEEEEE] dark:hover:bg-[#333333] active:scale-95"
                              title="Edit"
                            >
                              <Edit className="h-4 w-4 text-[#4B4B4B] dark:text-[#B0B0B0]" />
                            </button>
                            <button
                              onClick={() => openDeleteConfirmation(cat._id)}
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
              {!loading && categories.length === 0 && (
                <div className="py-12 text-center">
                  <div className="text-[#6F6F6F] dark:text-[#AAAAAA] font-inter">
                    No categories found. Create your first category to get
                    started.
                  </div>
                </div>
              )}
            </div>

            {/* Pagination Footer */}
            {categories.length > 0 && (
              <div className="bg-white dark:bg-[#1E1E1E] px-6 py-4 border-t border-[#E6E6E6] dark:border-[#333333]">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="text-sm text-[#6F6F6F] dark:text-[#AAAAAA] font-inter">
                    Showing {Math.min((currentPage - 1) * pageSize + 1, categories.length)} to {Math.min(currentPage * pageSize, categories.length)} of {categories.length} categories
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

        {/* Drawer */}
        <Drawer
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setEditingCategory(null);
          }}
          title={editingCategory ? "Edit Category" : "Create New Category"}
          size="lg"
        >
          <CategoryForm
            category={editingCategory}
            onSubmit={handleSubmit}
            onCancel={() => {
              setIsModalOpen(false);
              setEditingCategory(null);
            }}
          />
        </Drawer>

        {/* Confirmation Modal */}
        <ConfirmationModal
          isOpen={isConfirmModalOpen}
          onClose={() => setIsConfirmModalOpen(false)}
          onConfirm={handleConfirmDelete}
          title="Confirm Deletion"
          message="Are you sure you want to delete this category? This will also affect products associated with it. This action cannot be undone."
          confirmText={isDeleting ? "Deleting..." : "Delete"}
          loading={isDeleting}
        />
      </div>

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

export default AdminCategories;