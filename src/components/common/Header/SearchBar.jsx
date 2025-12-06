import React, { useState } from 'react';
import { HiSearch, HiMicrophone } from 'react-icons/hi';

const SearchBar = () => {
  const [searchQuery, setSearchQuery] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    // Handle search functionality
    console.log('Searching for:', searchQuery);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full relative">
      <div className="flex items-center border border-blue-500 rounded-lg overflow-hidden bg-white">
        <input
          type="text"
          placeholder="Search for products, brands and more"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full px-4 py-2 focus:outline-none text-gray-900"
        />
        <div className="flex">
          <button
            type="button"
            className="p-2 text-blue-600 hover:text-blue-800"
          >
            <HiMicrophone className="h-5 w-5" />
          </button>
          <button
            type="submit"
            className="p-2 bg-blue-600 hover:bg-blue-700 text-white"
          >
            <HiSearch className="h-5 w-5" />
          </button>
        </div>
      </div>
    </form>
  );
};

export default SearchBar;