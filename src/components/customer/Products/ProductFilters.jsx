import React, { useState } from 'react';
import { HiAdjustments, HiX } from 'react-icons/hi';

const ProductFilters = ({ onFilterChange, className = '' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [filters, setFilters] = useState({
    priceRange: '',
    sortBy: 'newest', // default "New Arrivals"
    size: '',
    colour: '',
    inStock: false,
  });

  const priceRanges = [
    { label: 'Under ₹500', value: '0-500' },
    { label: '₹500 - ₹1000', value: '500-1000' },
    { label: '₹1000 - ₹2000', value: '1000-2000' },
    { label: 'Over ₹2000', value: '2000-10000' }
  ];

  const sortOptions = [
    { label: 'New Arrivals', value: 'newest' },
    { label: 'Price: Low to High', value: 'price-asc' },
    { label: 'Price: High to Low', value: 'price-desc' }
  ];

  const sizeOptions = ['S', 'M', 'L', 'XL', 'XXL'];
  const colourOptions = ['Red', 'Blue', 'Green', 'Black', 'White', 'Yellow', 'Brown'];

  // Reset Filters
  const clearFilters = () => {
    const resetFilters = {
      priceRange: '',
      sortBy: 'newest',
      size: '',
      colour: '',
      inStock: false,
    };
    setFilters(resetFilters);
    onFilterChange(resetFilters);
  };

  // Apply Filters
  const applyFilters = () => {
    onFilterChange(filters);
    setIsOpen(false); // close sidebar on mobile
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className={className}>
      {/* Mobile Filter Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="lg:hidden w-full flex items-center justify-center bg-white border border-gray-300 rounded-lg px-3 font-medium text-gray-700"
      >
        <HiAdjustments className="h-4 w-4 mr-2 text-gray-600" />
        Filters
      </button>

      {/* Mobile Filter Overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setIsOpen(false)}></div>
          <div className="absolute right-0 top-0 h-full w-80 bg-white shadow-xl overflow-y-auto">
            <div className="p-5 pb-20">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-semibold">Filters</h2>
                <button onClick={() => setIsOpen(false)}>
                  <HiX className="h-5 w-5 text-gray-600" />
                </button>
              </div>
              <FilterContent
                filters={filters}
                priceRanges={priceRanges}
                sortOptions={sortOptions}
                sizeOptions={sizeOptions}
                colourOptions={colourOptions}
                onFilterChange={handleFilterChange}
                onClear={clearFilters}
                onApply={applyFilters}
              />
            </div>
          </div>
        </div>
      )}

      {/* Desktop Filters */}
      <div className="hidden lg:block bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sticky top-24">
        <FilterContent
          filters={filters}
          priceRanges={priceRanges}
          sortOptions={sortOptions}
          sizeOptions={sizeOptions}
          colourOptions={colourOptions}
          onFilterChange={handleFilterChange}
          onClear={clearFilters}
          onApply={applyFilters}
        />
      </div>
    </div>
  );
};

const FilterContent = ({
  filters,
  priceRanges,
  sortOptions,
  sizeOptions,
  colourOptions,
  onFilterChange,
  onClear,
  onApply
}) => {
  return (
    <div className="space-y-6">
      {/* Sort */}
      <SelectBox label="Sort By" options={sortOptions} value={filters.sortBy} onChange={(v) => onFilterChange('sortBy', v)} />

      {/* Price */}
      <SelectBox label="Price Range" options={[{ label: 'Any Price', value: '' }, ...priceRanges]} value={filters.priceRange} onChange={(v) => onFilterChange('priceRange', v)} />
 
      {/* In Stock */}
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-800">In Stock only</label>
        <input
          type="checkbox"
          checked={!!filters.inStock}
          onChange={(e) => onFilterChange('inStock', e.target.checked)}
          className="h-4 w-4"
        />
      </div>
 
      {/* Size */}
      <SelectBox label="Size" options={sizeOptions.map(s => ({ label: s, value: s }))} value={filters.size} onChange={(v) => onFilterChange('size', v)} />
 
      {/* Colour */}
      <SelectBox label="Colour" options={colourOptions.map(c => ({ label: c, value: c }))} value={filters.colour} onChange={(v) => onFilterChange('colour', v)} />
 
      {/* Buttons */}
      <div className="flex gap-3 pt-4 border-t">
        <button
          onClick={onApply}
          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg font-semibold text-sm transition"
        >
          Apply
        </button>
        <button
          onClick={onClear}
          className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-2.5 rounded-lg font-semibold text-sm transition"
        >
          Reset
        </button>
      </div>
    </div>
  );
};

// Reusable Select Box
const SelectBox = ({ label, options, value, onChange }) => (
  <div>
    <h3 className="text-sm font-medium text-gray-800 mb-2">{label}</h3>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
    >
      <option value="">All</option>
      {options.map(opt => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  </div>
);

export default ProductFilters;