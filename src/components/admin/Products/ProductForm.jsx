import React, { useState } from 'react';
import { HiUpload, HiX } from 'react-icons/hi';

const ProductForm = ({ product, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: product?.name || '',
    price: product?.price || '',
    originalPrice: product?.originalPrice || '',
    description: product?.description || '',
    category: product?.category || '',
    subcategory: product?.subcategory || '',
    // Now using arrays instead of comma strings
    sizes: Array.isArray(product?.sizes) ? product.sizes : [],
    colours: Array.isArray(product?.colours) ? product.colours : [],
    inStock: product?.inStock !== undefined ? product.inStock : true,
    images: product?.images || []
  });

  const [newImage, setNewImage] = useState('');

  const categories = [
    'T-shirts', 'Gift Items', 'Beauty', 'Shoes', 'Interior', 'Sports', 'Toys', 'Electronics'
  ];

  const subcategories = {
    'T-shirts': ['Bengali', 'English', 'Couple', 'Oversized', 'Women', 'Travel', 'Islamic', 'Durga Puja', 'Customized'],
    'Gift Items': ['Personalised Gift', 'Combo Gift', 'Anniversary Gift', 'Birthday Gift', 'Perfumes', 'Soft Toys', 'Utility Gifts'],
    'Beauty': ['Skincare', 'Makeup', 'Haircare', 'Fragrances'],
    'Shoes': ['Casual', 'Sports', 'Formal', 'Sneakers']
  };

  // Predefined variant options (can be extended)
  const SIZE_OPTIONS = ['S-36', 'M-38', 'L-40', 'XL-42', '2XL-44', '3XL-46', '4XL-48'];
  const COLOR_OPTIONS = ['Red', 'Black', 'Blue', 'White', 'Navy', 'Grey', 'Green'];

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Toggle helpers for sizes/colours
  const handleToggleSize = (size) => {
    setFormData(prev => {
      const exists = prev.sizes.includes(size);
      return { ...prev, sizes: exists ? prev.sizes.filter(s => s !== size) : [...prev.sizes, size] };
    });
  };

  const handleToggleColour = (colour) => {
    setFormData(prev => {
      const exists = prev.colours.includes(colour);
      return { ...prev, colours: exists ? prev.colours.filter(c => c !== colour) : [...prev.colours, colour] };
    });
  };

  const handleAddImage = () => {
    if (newImage.trim()) {
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, newImage.trim()]
      }));
      setNewImage('');
    }
  };

  const handleRemoveImage = (index) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const payload = {
      ...formData,
      // Ensure arrays are unique and trimmed
      sizes: Array.from(new Set((formData.sizes || []).map(s => String(s).trim()).filter(Boolean))),
      colours: Array.from(new Set((formData.colours || []).map(c => String(c).trim()).filter(Boolean))),
    };

    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Product Name *</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-600"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹) *</label>
          <input
            type="number"
            name="price"
            value={formData.price}
            onChange={handleInputChange}
            required
            min="0"
            step="0.01"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-600"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Original Price (₹)</label>
          <input
            type="number"
            name="originalPrice"
            value={formData.originalPrice}
            onChange={handleInputChange}
            min="0"
            step="0.01"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-600"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
          <select
            name="category"
            value={formData.category}
            onChange={handleInputChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-600"
          >
            <option value="">Select Category</option>
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>
      </div>

      {formData.category && subcategories[formData.category] && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Subcategory</label>
          <select
            name="subcategory"
            value={formData.subcategory}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-600"
          >
            <option value="">Select Subcategory</option>
            {subcategories[formData.category].map(subcategory => (
              <option key={subcategory} value={subcategory}>{subcategory}</option>
            ))}
          </select>
        </div>
      )}

      {/* Sizes & Colours (chip selectors) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Size</label>
          <div className="flex flex-wrap gap-2">
            {SIZE_OPTIONS.map((s) => {
              const active = formData.sizes.includes(s);
              return (
                <button
                  type="button"
                  key={s}
                  onClick={() => handleToggleSize(s)}
                  className={`px-3 py-1.5 rounded-xl border-2 text-sm font-semibold transition-all
                    ${active ? 'bg-black text-white border-black' : 'bg-white text-gray-800 border-gray-300 hover:border-gray-400'}`}
                >
                  {s}
                </button>
              );
            })}
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Color</label>
          <div className="flex flex-wrap gap-2">
            {COLOR_OPTIONS.map((c) => {
              const active = formData.colours.includes(c);
              return (
                <button
                  type="button"
                  key={c}
                  onClick={() => handleToggleColour(c)}
                  className={`px-3 py-1.5 rounded-xl border-2 text-sm font-semibold transition-all
                    ${active ? 'bg-black text-white border-black' : 'bg-white text-gray-800 border-gray-300 hover:border-gray-400'}`}
                >
                  {c}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleInputChange}
          required
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-600"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Product Images</label>
        <div className="flex space-x-2 mb-2">
          <input
            type="text"
            value={newImage}
            onChange={(e) => setNewImage(e.target.value)}
            placeholder="Enter image URL"
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-600"
          />
          <button
            type="button"
            onClick={handleAddImage}
            className="bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700"
          >
            <HiUpload className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {formData.images.map((image, index) => (
            <div key={index} className="relative group">
              <img
                src={image}
                alt={`Product ${index + 1}`}
                className="w-full h-24 object-cover rounded-lg"
              />
              <button
                type="button"
                onClick={() => handleRemoveImage(index)}
                className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <HiX className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <label className="flex items-center">
        <input
          type="checkbox"
          name="inStock"
          checked={formData.inStock}
          onChange={handleInputChange}
          className="rounded text-purple-600 focus:ring-purple-500"
        />
        <span className="ml-2 text-sm text-gray-600">In Stock</span>
      </label>

      <div className="flex space-x-4">
        <button
          type="submit"
          className="bg-purple-600 hover:bg-purple-700 text-white font-semibold py-2 px-6 rounded-md"
        >
          {product ? 'Update Product' : 'Add Product'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-semibold py-2 px-6 rounded-md"
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

export default ProductForm;