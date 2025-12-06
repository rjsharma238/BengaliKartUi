import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Upload, ChevronRight, Calendar } from 'lucide-react';

const PersonalizedGiftForm = () => {
  const navigate = useNavigate();
  const [showMessageSection, setShowMessageSection] = useState(false);
  const [selectedOccasion, setSelectedOccasion] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [deliveryOption, setDeliveryOption] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [uploadedFile, setUploadedFile] = useState(null);
  const [location, setLocation] = useState('');
  const [errors, setErrors] = useState({});

  const occasions = [
    'Birthday', 'Anniversary', 'Diwali', 'Valentine\'s Day',
    'Mother\'s Day', 'Father\'s Day', 'Christmas', 'New Year',
    'Durga Puja', 'Pohela Boishakh', 'Wedding', 'Graduation',
    'Baby Shower', 'Housewarming', 'Retirement', 'Thank You'
  ];

  const messageTemplates = [
    'Happy Birthday! Wishing you a fantastic year ahead.',
    'Congratulations on your anniversary! Cheers to many more years.',
    'Happy Diwali! May this festival bring joy and prosperity.',
    'Wishing you a Merry Christmas and a Happy New Year!',
    'Happy New Year! May this year bring you success and happiness.'
  ];
  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Check file size (100KB - 10MB)
      const sizeInMB = file.size / (1024 * 1024);
      if (sizeInMB < 0.1 || sizeInMB > 10) {
        alert('File size must be between 100KB and 10MB');
        return;
      }
      // Check file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        alert('Only .jpg, .jpeg, and .png files are allowed');
        return;
      }
      setUploadedFile(file);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!location.trim()) {
      newErrors.location = 'Location is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleProceedToCheckout = () => {
    if (validateForm()) {
      // Save personalization data to localStorage
      const personalizationData = {
        location,
        occasion: selectedOccasion,
        message: selectedTemplate,
        template: selectedTemplate,
        deliveryDate: deliveryOption === 'Later' ? selectedDate : deliveryOption,
        imageUrl: uploadedFile ? URL.createObjectURL(uploadedFile) : null,
        dear: '', // Add dear and from if needed
        from: '',
      };
      localStorage.setItem('giftPersonalization', JSON.stringify(personalizationData));
      navigate('/checkout');
    }
  };

  const handleSkip = () => {
    // Skip personalization and go to checkout
    navigate('/checkout');
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-lg p-6 space-y-6">
      <h2 className="text-2xl font-bold text-gray-800 text-center mb-6">Personalized Gift Items</h2>

      {/* Gift Receiver Location */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">Gift Receiver Location *</label>
        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="📍 700135 Kolkata, WB"
            className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none ${
              errors.location ? 'border-red-500' : 'border-gray-300'
            }`}
          />
        </div>
        {errors.location && <p className="text-red-500 text-sm">{errors.location}</p>}
      </div>

      {/* Add Personalized Details */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">Add Personalized Details</label>
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
          <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <p className="text-sm text-gray-600 mb-2">
            Upload your photo (.jpg/.jpeg/.png)
          </p>
          <p className="text-xs text-gray-500 mb-4">
            File size: 100KB - 10MB
          </p>
          <label className="inline-flex items-center px-4 py-2 bg-yellow-400 text-black rounded-lg cursor-pointer hover:bg-yellow-300 transition-colors font-medium">
            <Upload className="h-4 w-4 mr-2" />
            Select Photo
            <input
              type="file"
              accept=".jpg,.jpeg,.png"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
          {uploadedFile && (
            <div className="mt-4">
              <p className="text-sm text-gray-600 mb-2">Preview:</p>
              <img
                src={URL.createObjectURL(uploadedFile)}
                alt="Uploaded preview"
                className="w-32 h-32 object-cover rounded-lg border border-gray-300"
              />
            </div>
          )}
        </div>
      </div>

      {/* Add Message */}
      <div className="space-y-2">
        <button
          onClick={() => setShowMessageSection(!showMessageSection)}
          className="w-full flex items-center justify-between p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <span className="font-medium text-gray-700">Add Message</span>
          <ChevronRight className={`h-5 w-5 text-gray-400 transform transition-transform ${showMessageSection ? 'rotate-90' : ''}`} />
        </button>

        {showMessageSection && (
          <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
            {/* Occasion Selection */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Occasion</label>
              <div className="flex flex-wrap gap-2">
                {occasions.map((occasion) => (
                  <button
                    key={occasion}
                    onClick={() => setSelectedOccasion(occasion)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                      selectedOccasion === occasion
                        ? 'bg-yellow-400 text-black'
                        : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-100'
                    }`}
                  >
                    {occasion}
                  </button>
                ))}
              </div>
            </div>

            {/* Message Template */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Message Template</label>
              <select
                value={selectedTemplate}
                onChange={(e) => setSelectedTemplate(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="">Select a template</option>
                {messageTemplates.map((template, index) => (
                  <option key={index} value={template}>{template}</option>
                ))}
              </select>
            </div>

            {/* Message Inputs */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Dear</label>
                <input
                  type="text"
                  placeholder="Name"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">From</label>
                <input
                  type="text"
                  placeholder="Your Name"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
              <textarea
                rows={4}
                value={selectedTemplate}
                onChange={(e) => setSelectedTemplate(e.target.value)}
                placeholder="Write your personalized message..."
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
              />
            </div>
          </div>
        )}
      </div>

      {/* Select Delivery Date */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">Select Delivery Date</label>
        <div className="grid grid-cols-3 gap-2">
          {['Today', 'Tomorrow', 'Later'].map((option) => (
            <button
              key={option}
              onClick={() => setDeliveryOption(option)}
              className={`p-3 rounded-lg border transition-colors ${
                deliveryOption === option
                  ? 'bg-yellow-400 text-black border-yellow-400'
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              }`}
            >
              {option}
            </button>
          ))}
        </div>

        {deliveryOption === 'Later' && (
          <div className="mt-2">
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4">
        <button
          onClick={handleSkip}
          className="flex-1 bg-gray-200 text-gray-700 py-3 px-6 rounded-lg font-medium hover:bg-gray-300 transition-colors"
        >
          Skip Personalization
        </button>
        <button
          onClick={handleProceedToCheckout}
          className="flex-1 bg-yellow-400 text-black py-3 px-6 rounded-lg font-medium hover:bg-yellow-300 transition-colors"
        >
          Proceed to Checkout
        </button>
      </div>
    </div>
  );
};

export default PersonalizedGiftForm;