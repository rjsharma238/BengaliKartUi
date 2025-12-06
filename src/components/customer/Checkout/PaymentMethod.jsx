import React, { useState } from 'react';
import { HiCreditCard, HiCheckCircle } from 'react-icons/hi';

const PaymentMethod = ({ onSelect }) => {
  const [selectedMethod, setSelectedMethod] = useState('credit-card');
  const [cardDetails, setCardDetails] = useState({
    number: '',
    name: '',
    expiry: '',
    cvv: ''
  });

  const paymentMethods = [
    { id: 'credit-card', label: 'Credit/Debit Card', icon: HiCreditCard },
    { id: 'upi', label: 'UPI' },
    { id: 'cod', label: 'Cash on Delivery' }
  ];

  const handleMethodSelect = (methodId) => {
    setSelectedMethod(methodId);
    onSelect(methodId);
  };

  const handleCardInputChange = (e) => {
    const { name, value } = e.target;
    setCardDetails(prev => ({ ...prev, [name]: value }));
  };

  const formatCardNumber = (value) => {
    return value.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim();
  };

  const handleCardNumberChange = (e) => {
    const formatted = formatCardNumber(e.target.value.replace(/\D/g, ''));
    setCardDetails(prev => ({ ...prev, number: formatted }));
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium mb-4">Select Payment Method</h3>
        <div className="space-y-2">
          {paymentMethods.map(method => (
            <label
              key={method.id}
              className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                selectedMethod === method.id
                  ? 'border-purple-600 bg-purple-50'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
            >
              <input
                type="radio"
                name="paymentMethod"
                value={method.id}
                checked={selectedMethod === method.id}
                onChange={() => handleMethodSelect(method.id)}
                className="sr-only"
              />
              {method.icon && (
                <method.icon className="h-6 w-6 mr-3 text-gray-600" />
              )}
              <span className="flex-1">{method.label}</span>
              {selectedMethod === method.id && (
                <HiCheckCircle className="h-6 w-6 text-purple-600" />
              )}
            </label>
          ))}
        </div>
      </div>

      {selectedMethod === 'credit-card' && (
        <div className="bg-gray-50 p-6 rounded-lg">
          <h4 className="font-medium mb-4">Card Details</h4>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Card Number</label>
              <input
                type="text"
                name="number"
                value={cardDetails.number}
                onChange={handleCardNumberChange}
                placeholder="1234 5678 9012 3456"
                maxLength={19}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name on Card</label>
              <input
                type="text"
                name="name"
                value={cardDetails.name}
                onChange={handleCardInputChange}
                placeholder="John Doe"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-600"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date</label>
                <input
                  type="text"
                  name="expiry"
                  value={cardDetails.expiry}
                  onChange={handleCardInputChange}
                  placeholder="MM/YY"
                  maxLength={5}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">CVV</label>
                <input
                  type="text"
                  name="cvv"
                  value={cardDetails.cvv}
                  onChange={handleCardInputChange}
                  placeholder="123"
                  maxLength={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedMethod === 'upi' && (
        <div className="bg-gray-50 p-6 rounded-lg">
          <h4 className="font-medium mb-4">UPI Details</h4>
          <input
            type="text"
            placeholder="Enter your UPI ID"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-600"
          />
        </div>
      )}

      {selectedMethod === 'cod' && (
        <div className="bg-yellow-50 p-6 rounded-lg border border-yellow-200">
          <h4 className="font-medium mb-2">Cash on Delivery</h4>
          <p className="text-yellow-700 text-sm">
            Pay when your order is delivered. Additional ₹50 charge may apply.
          </p>
        </div>
      )}
    </div>
  );
};

export default PaymentMethod;