import React, { useEffect, useState } from 'react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { API_BASE_URL, IN_STATES, PINCODE_REGEX } from '../../utils/constants';
import { validatePhone } from '../../utils/helpers';
import { useNavigate, useLocation } from 'react-router-dom';
import PaymentMethod from '../../components/customer/Checkout/PaymentMethod';
import PersonalizedGiftForm from '../../components/customer/PersonalizedGiftForm';
const Checkout = () => {
  const { cartItems, getCartTotal, clearCart } = useCart();
  const { getToken, user, updateProfile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const singleItem = (location.state && location.state.singleItem) ? location.state.singleItem : null;
  const itemsSource = singleItem ? [singleItem] : cartItems;

  // Coupons/offers
  const [offers, setOffers] = useState([]);
  const [showCoupons, setShowCoupons] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponCode, setCouponCode] = useState('');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    // Default to online payment so Razorpay opens unless user explicitly chooses COD
    paymentMethod: 'credit-card'
  });

  // Saved/default address handling
  const addresses = Array.isArray(user?.addresses) ? user.addresses : [];
  const defaultIdx = Math.max(0, addresses.findIndex(a => a.isDefault));
  const [selectedAddressIdx, setSelectedAddressIdx] = useState(addresses.length ? defaultIdx : -1);
  const selectedAddress = addresses.length ? (addresses[selectedAddressIdx] || addresses[0]) : null;
  const [useSavedAddress, setUseSavedAddress] = useState(!!selectedAddress);
  const [saveAsDefault, setSaveAsDefault] = useState(!selectedAddress);

  // Autofill fields from selected saved address
  useEffect(() => {
    if (useSavedAddress && selectedAddress) {
      setFormData(prev => ({
        ...prev,
        firstName: (selectedAddress.fullName || '').split(' ').slice(0, -1).join(' ') || prev.firstName,
        lastName: (selectedAddress.fullName || '').split(' ').slice(-1).join(' ') || prev.lastName,
        email: prev.email, // email not stored in address; keep as-is
        phone: selectedAddress.phone || prev.phone,
        address: selectedAddress.addressLine1 || selectedAddress.address || prev.address,
        city: selectedAddress.city || prev.city,
        state: selectedAddress.state || prev.state,
        pincode: selectedAddress.pincode || prev.pincode,
      }));
    }
  }, [useSavedAddress, selectedAddressIdx]);

  // Fetch active offers (coupons)
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/offers?active_only=true`);
        const data = await res.json();
        if (res.ok && Array.isArray(data?.data)) {
          setOffers(data.data);
        }
      } catch (_) {
        // ignore
      }
    })();
  }, []);

  // Razorpay script loader (kept for future; not used when only COD)
  const [rzpReady, setRzpReady] = useState(false);
  useEffect(() => {
    const id = 'razorpay-sdk';
    if (document.getElementById(id)) {
      setRzpReady(true);
      return;
    }
    const script = document.createElement('script');
    script.id = id;
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => setRzpReady(true);
    script.onerror = () => setRzpReady(false);
    document.body.appendChild(script);
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Build shipping address from saved/default or form
  const getShippingAddress = () => {
    if (useSavedAddress && selectedAddress) {
      const a = selectedAddress || {};
      const fullName = a.fullName || `${formData.firstName} ${formData.lastName}`.trim();
      return {
        fullName,
        addressLine1: a.addressLine1 || a.address || '',
        addressLine2: a.addressLine2 || '',
        city: a.city || '',
        state: a.state || '',
        pincode: a.pincode || '',
        phone: a.phone || ''
      };
    }
    return {
      fullName: `${formData.firstName} ${formData.lastName}`.trim(),
      addressLine1: formData.address,
      addressLine2: '',
      city: formData.city,
      state: formData.state,
      pincode: formData.pincode,
      phone: formData.phone,
    };
  };


  // COD order placement
  const placeCODOrder = async () => {
    const token = getToken();
    const shippingAddress = getShippingAddress();
    const items = itemsSource.map(ci => ({
      product: ci.id || ci._id,
      name: ci.name,
      quantity: ci.quantity,
      price: ci.price,
      image: Array.isArray(ci.images) && ci.images.length ? ci.images[0] : undefined,
      // include selected variants for accurate order lines
      variantSize: ci.variantSize,
      variantColour: ci.variantColour,
      comboColours: Array.isArray(ci.comboColours) ? ci.comboColours : undefined,
    }));
 
    const res = await fetch(`${API_BASE_URL}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        items,
        totalAmount: total,
        shippingAddress,
        paymentDetails: {
          status: 'Pending',
          method: 'COD',
          currency: 'INR',
          amount: Math.round(total * 100) / 100,
        },
        personalization: personalizationData,
      }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data?.message || 'Failed to create COD order');
    return data?.data;
  };

  // Navigate to order success with order in state and query for fallback
  const goToSuccess = (order) => {
    if (!singleItem) {
      try { clearCart(); } catch (_) { }
    }
    // Clear personalization data
    localStorage.removeItem('giftPersonalization');
    const id = order?._id ? `?id=${order._id}` : '';
    // Route fix: correct path is /order-success (without /customer prefix)
    navigate(`/order-success${id}`, { state: { order } });
  };

  // Razorpay flow
  const payWithRazorpay = async () => {
    if (!rzpReady) throw new Error('Payment SDK not loaded. Please try again.');

    // Create backend Razorpay order
    const token = getToken();
    const amountPaise = Math.round(total * 100);

    const orderRes = await fetch(`${API_BASE_URL}/payments/razorpay/order`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ amount: amountPaise, currency: 'INR' }),
    });
    const orderData = await orderRes.json();
    if (!orderRes.ok) throw new Error(orderData?.message || 'Failed to initialize payment');

    const options = {
      key: orderData.keyId,
      amount: orderData.amount,
      currency: orderData.currency || 'INR',
      name: 'BengaliKart',
      description: 'Order Payment',
      order_id: orderData.orderId,
      prefill: {
        name: `${formData.firstName} ${formData.lastName}`.trim(),
        email: formData.email,
        contact: formData.phone,
      },
      handler: async function (response) {
        // Payment succeeded on client; create order in backend
        try {
          const shippingAddress = getShippingAddress();
          const items = itemsSource.map(ci => ({
            product: ci.id || ci._id,
            name: ci.name,
            quantity: ci.quantity,
            price: ci.price,
            image: Array.isArray(ci.images) && ci.images.length ? ci.images[0] : undefined,
            variantSize: ci.variantSize,
            variantColour: ci.variantColour,
            comboColours: Array.isArray(ci.comboColours) ? ci.comboColours : undefined,
          }));

          const orderRes2 = await fetch(`${API_BASE_URL}/orders`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify({
              items,
              totalAmount: total,
              shippingAddress,
              paymentDetails: {
                paymentId: response.razorpay_payment_id,
                orderId: response.razorpay_order_id,
                signature: response.razorpay_signature,
                status: 'Paid',
                method: 'Razorpay',
                currency: orderData.currency || 'INR',
                amount: amountPaise / 100,
              },
              personalization: personalizationData,
            }),
          });

          const created = await orderRes2.json();
          if (!orderRes2.ok) {
            throw new Error(created?.message || 'Order creation failed');
          }

          // Success: clear cart and route to success with order details
          const order = created?.data || created;
          goToSuccess(order);
        } catch (e) {
          alert(e.message || 'Payment succeeded but order creation failed');
        }
      },
      modal: {
        ondismiss: function () {
          alert('Payment cancelled. No order has been created.');
        }
      },
      theme: { color: '#7C3AED' },
    };

    const rzp = new window.Razorpay(options);
    // Explicitly handle failed payments (no order will be created on failure)
    rzp.on('payment.failed', function (resp) {
      const msg = resp?.error?.description || 'Payment failed. No order has been created.';
      alert(msg);
    });
    rzp.open();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Validate only when entering a new address
      if (!useSavedAddress) {
        if (!PINCODE_REGEX.test(String(formData.pincode || '').trim())) {
          alert('Please enter a valid 6-digit PIN code');
          return;
        }
        if (!validatePhone(String(formData.phone || '').trim())) {
          alert('Please enter a valid phone number');
          return;
        }
        if (!IN_STATES.includes(formData.state)) {
          alert('Please select a valid state');
          return;
        }
      }

      // Optionally save this address as default into user profile
      if (!useSavedAddress && saveAsDefault) {
        const addr = {
          label: 'Default',
          fullName: `${formData.firstName} ${formData.lastName}`.trim(),
          addressLine1: formData.address,
          addressLine2: '',
          city: formData.city,
          state: formData.state,
          pincode: formData.pincode,
          phone: formData.phone,
          isDefault: true,
        };
        let list = Array.isArray(user?.addresses) ? user.addresses.map(a => ({ ...a, isDefault: false })) : [];
        list.push(addr);
        try { await updateProfile({ addresses: list }); } catch (_) { }
      }

      if (formData.paymentMethod === 'cod') {
        const order = await placeCODOrder();
        goToSuccess(order);
      } else {
        await payWithRazorpay();
      }
    } catch (err) {
      alert(err.message || 'Checkout failed');
    }
  };

  const subtotal = singleItem ? ((Number(singleItem.price) || 0) * (singleItem.quantity || 1)) : getCartTotal();
  const shipping = subtotal > 999 ? 0 : 50;
  const tax = subtotal * 0.18;

  // Coupon eligibility: use subtotal for minOrder (commonly defined that way)
  const isCouponEligible = (c) => {
    if (!c) return false;
    const validTime = !c.validUntil || new Date(c.validUntil) >= new Date();
    const meetsMin = typeof c.minOrder === 'number' ? subtotal >= c.minOrder : true;
    return (c.isActive !== false) && validTime && meetsMin;
  };

  const computeDiscount = (coupon) => {
    if (!coupon || !isCouponEligible(coupon)) return 0;
    const t = String(coupon.type || 'percentage').toLowerCase();
    const d = Number(coupon.discount || 0);
    if (t === 'percentage') return Math.max(0, Math.min(subtotal * (d / 100), subtotal));
    if (t === 'flat') return Math.max(0, Math.min(d, subtotal));
    if (t === 'shipping') return Math.max(0, Math.min(shipping, subtotal));
    return 0;
  };

  const discount = computeDiscount(appliedCoupon);
  const total = Math.max(0, subtotal + shipping + tax - discount);

  const eligibleOffers = offers.filter(o => isCouponEligible(o));
  const ineligibleOffers = offers.filter(o => !isCouponEligible(o));

  const applyCoupon = (c) => {
    if (isCouponEligible(c)) setAppliedCoupon(c);
  };

  // Check if cart has gift items
  const hasGiftItems = itemsSource.some(item => {
    const categoryName = item?.category?.name || '';
    return categoryName.toLowerCase().includes('gift');
  });

  // Get personalization data
  const personalizationData = JSON.parse(localStorage.getItem('giftPersonalization') || 'null');

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left: Shipping & Payment method */}
        <div>
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">Shipping Information</h2>
            {addresses.length > 0 && (
              <div className="mb-4 rounded-lg border p-3 bg-gray-50">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-4">
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="radio"
                        name="addrMode"
                        checked={useSavedAddress}
                        onChange={() => setUseSavedAddress(true)}
                      />
                      <span>Use saved address</span>
                    </label>
                    <label className="inline-flex items-center gap-2">
                      <input
                        type="radio"
                        name="addrMode"
                        checked={!useSavedAddress}
                        onChange={() => setUseSavedAddress(false)}
                      />
                      <span>Enter a new address</span>
                    </label>
                  </div>

                  {useSavedAddress && addresses.length > 1 && (
                    <div className="flex items-center gap-2">
                      <label className="text-sm text-gray-700">Choose address:</label>
                      <select
                        className="px-2 py-1 border rounded-md"
                        value={String(selectedAddressIdx)}
                        onChange={(e) => setSelectedAddressIdx(Number(e.target.value))}
                      >
                        {addresses.map((a, idx) => (
                          <option key={idx} value={idx}>
                            {(a.label || `Address ${idx + 1}`)} — {a.city}, {a.state}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {selectedAddress && (
                    <div className="text-sm text-gray-700">
                      <div className="font-semibold">{selectedAddress.fullName}</div>
                      <div>
                        {selectedAddress.addressLine1}
                        {selectedAddress.addressLine2 ? `, ${selectedAddress.addressLine2}` : ''}
                      </div>
                      <div>{selectedAddress.city}, {selectedAddress.state} {selectedAddress.pincode}</div>
                      <div>Phone: {selectedAddress.phone}</div>
                    </div>
                  )}
                </div>
              </div>
            )}
            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                  <select
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-600 bg-white"
                  >
                    <option value="">Select state</option>
                    {IN_STATES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">PIN Code</label>
                  <input
                    type="text"
                    name="pincode"
                    value={formData.pincode}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-600"
                  />
                </div>
              </div>

              {!useSavedAddress && addresses.length === 0 && (
                <label className="flex items-center gap-2 mb-4">
                  <input
                    type="checkbox"
                    checked={saveAsDefault}
                    onChange={(e) => setSaveAsDefault(e.target.checked)}
                    className="rounded text-purple-600 focus:ring-purple-500"
                  />
                  <span className="text-sm text-gray-700">Save this as my default address</span>
                </label>
              )}

              {/* Payment Method */}
              <div className="mb-6">
                <h2 className="text-lg font-semibold mb-3">Payment Method</h2>
                <PaymentMethod
                  onSelect={(methodId) =>
                    setFormData((prev) => ({ ...prev, paymentMethod: methodId }))
                  }
                />
                {!rzpReady && formData.paymentMethod !== 'cod' && (
                  <div className="text-sm text-yellow-800 bg-yellow-50 border border-yellow-200 rounded p-2 mt-3">
                    Initializing payment gateway... If this takes a while, you can choose COD or wait a moment.
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={formData.paymentMethod !== 'cod' && !rzpReady}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-4 rounded-lg disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {formData.paymentMethod === 'cod' ? 'Confirm Order' : 'Pay Securely'}
              </button>
            </form>
          </div>
        </div>

        {/* Right: Payment breakdown and coupons */}
        <div>
          <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Order Summary</h2>

            <div className="mb-6">
              {itemsSource.map(item => (
                <div key={item.key || item.id || item._id} className="py-3 border-b border-gray-200">
                  <div className="flex justify-between">
                    <div className="min-w-0">
                      <div className="font-medium truncate">{item.name}</div>
                      <div className="text-xs text-gray-600 mt-1 flex flex-wrap items-center gap-2">
                        {item.variantSize && <span className="px-2 py-0.5 border rounded-full">Size: {item.variantSize}</span>}
                        {item.variantColour && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 border rounded-full">
                            <span className="inline-block w-3 h-3 rounded-full border" style={{ background: item.variantColour }} />
                            {item.variantColour}
                          </span>
                        )}
                        {Array.isArray(item.comboColours) && item.comboColours.length > 0 && (
                          <span className="flex items-center gap-1">
                            <span className="text-gray-500">Combo:</span>
                            {item.comboColours.slice(0, 4).map((c, i) => (
                              <span key={i} className="w-3.5 h-3.5 rounded-full border" style={{ background: c }} />
                            ))}
                          </span>
                        )}
                        <span className="text-gray-500">x {item.quantity}</span>
                      </div>
                    </div>
                    <span className="font-semibold shrink-0">₹{(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Coupons */}
            <div className="mb-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700">Coupon</span>
                <button
                  type="button"
                  onClick={() => setShowCoupons(true)}
                  className="text-blue-600 hover:text-blue-700 text-sm font-semibold"
                >
                  View Available
                </button>
              </div>
              {appliedCoupon ? (
                <div className="mt-2 text-sm">
                  <span className="inline-flex items-center gap-2 px-2 py-1 rounded bg-green-100 text-green-800 font-semibold">
                    {appliedCoupon.code} applied
                  </span>
                </div>
              ) : (
                <div className="mt-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      placeholder="Enter coupon code"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-600"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (couponCode === 'GETCASH10') {
                          const coupon = {
                            code: 'GETCASH10',
                            type: 'percentage',
                            discount: 10,
                            minOrder: 0,
                            title: '10% Cashback',
                            subtitle: 'Get 10% off on all orders'
                          };
                          applyCoupon(coupon);
                          setCouponCode('');
                        } else {
                          alert('Invalid coupon code');
                        }
                      }}
                      className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700"
                    >
                      Apply
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>{shipping === 0 ? 'Free' : `₹${shipping.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between">
                <span>Tax (18%)</span>
                <span>₹{tax.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-700">
                  <span>Discount ({appliedCoupon?.code})</span>
                  <span>-₹{discount.toFixed(2)}</span>
                </div>
              )}
              <div className="border-t border-gray-200 pt-3 flex justify-between font-semibold text-lg">
                <span>Total</span>
                <span>₹{total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Coupons Modal */}
          {showCoupons && (
            <div className="fixed inset-0 z-50 flex items-center justify-center">
              <div className="absolute inset-0 bg-black/40" onClick={() => setShowCoupons(false)} />
              <div className="relative bg-white rounded-xl shadow-xl w-full max-w-md p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-bold">Available Coupons</h3>
                  <button onClick={() => setShowCoupons(false)} className="text-gray-500 hover:text-gray-700">Close</button>
                </div>
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {eligibleOffers.map(c => (
                    <button
                      key={c._id || c.code}
                      onClick={() => { applyCoupon(c); setShowCoupons(false); }}
                      className="w-full text-left border rounded-lg p-3 hover:bg-green-50"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-semibold">{c.title} — <span className="text-blue-700">{c.code}</span></div>
                          <div className="text-sm text-gray-600">{c.subtitle}</div>
                          <div className="text-xs text-gray-500">Min order: ₹{Number(c.minOrder || 0).toFixed(0)}</div>
                        </div>
                        <span className="text-green-700 font-semibold">Apply</span>
                      </div>
                    </button>
                  ))}
                  {ineligibleOffers.map(c => (
                    <div key={c._id || c.code} className="w-full text-left border rounded-lg p-3 bg-gray-50 opacity-60 cursor-not-allowed">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-semibold">{c.title} — <span className="text-gray-600">{c.code}</span></div>
                          <div className="text-sm text-gray-600">{c.subtitle}</div>
                          <div className="text-xs text-gray-500">Min order: ₹{Number(c.minOrder || 0).toFixed(0)}</div>
                        </div>
                        <span className="text-gray-500 font-semibold">Not eligible</span>
                      </div>
                    </div>
                  ))}
                  {offers.length === 0 && <div className="text-sm text-gray-500">No coupons available</div>}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Personalized Gift Form for Gift Items */}
      {hasGiftItems && (
        <div className="mt-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Personalize Your Gifts</h2>
            <PersonalizedGiftForm />
          </div>
        </div>
      )}
    </div>
  );
};

export default Checkout;