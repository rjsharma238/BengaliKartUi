import React from 'react';
import { HiTrash, HiPlus, HiMinus } from 'react-icons/hi';

const CartItem = ({ item, onUpdateQuantity, onRemove }) => {
  const handleQuantityChange = (newQuantity) => {
    if (newQuantity < 1) return;
    onUpdateQuantity(item.id, newQuantity);
  };

  const increment = () => handleQuantityChange(item.quantity + 1);
  const decrement = () => handleQuantityChange(item.quantity - 1);

  return (
    <div className="flex items-center py-4 border-b border-gray-200">
      <img
        src={item.images[0]}
        alt={item.name}
        className="w-20 h-20 object-contain rounded-lg"
      />
      
      <div className="ml-4 flex-1">
        <h3 className="text-lg font-medium text-gray-900">{item.name}</h3>
        <p className="text-gray-600 text-sm">{item.category}</p>
        <p className="text-lg font-bold text-gray-900 mt-1">₹{item.price}</p>
        
        <div className="flex items-center mt-3">
          <div className="flex items-center border border-gray-300 rounded-md">
            <button
              onClick={decrement}
              className="p-2 hover:bg-gray-100"
              disabled={item.quantity <= 1}
            >
              <HiMinus className="h-4 w-4" />
            </button>
            <span className="px-3 py-1 min-w-[2rem] text-center">{item.quantity}</span>
            <button
              onClick={increment}
              className="p-2 hover:bg-gray-100"
            >
              <HiPlus className="h-4 w-4" />
            </button>
          </div>
          
          <button
            onClick={() => onRemove(item.id)}
            className="ml-4 text-red-600 hover:text-red-800 flex items-center"
          >
            <HiTrash className="h-5 w-5 mr-1" />
            Remove
          </button>
        </div>
      </div>
      
      <div className="text-right">
        <p className="text-lg font-bold text-gray-900">
          ₹{(item.price * item.quantity).toFixed(2)}
        </p>
      </div>
    </div>
  );
};

export default CartItem;