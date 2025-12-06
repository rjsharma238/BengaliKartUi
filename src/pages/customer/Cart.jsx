import React from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, Tag, ShoppingCart, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { resolveImageUrl } from '../../utils/helpers';

const CartPage = () => {
  const { cartItems, updateQuantity, removeFromCart, getCartTotal } = useCart();

  const subtotal = getCartTotal();
  const totalDiscount = cartItems.reduce((acc, item) => acc + ((item.originalPrice || item.price) - item.price) * item.quantity, 0);
  const shippingFee = subtotal > 500 ? 0 : 49;
  const totalAmount = subtotal + shippingFee;

  if (cartItems.length === 0) {
    return (
      <div className="bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center py-16">
          <ShoppingCart className="h-24 w-24 mx-auto text-gray-300" />
          <h2 className="mt-6 text-2xl font-bold text-gray-800">Your Cart is Empty</h2>
          <p className="mt-2 text-gray-500">Looks like you haven't added anything to your cart yet.</p>
          <Link to="/" className="mt-8 inline-flex items-center gap-2 bg-blue-600 text-white font-bold px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors">
            Continue Shopping
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="container mx-auto px-4 py-8 lg:py-12">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl lg:text-4xl font-black text-gray-900 mb-8">My Cart</h1>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12 items-start">
            {/* Cart Items Section */}
            <div className="lg:col-span-2 space-y-6">
              {cartItems.map((item) => (
                <div key={item.key || item.id || item._id} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 flex flex-col sm:flex-row gap-6">
                  <Link to={`/product/${item.id ?? item._id}`} className="flex-shrink-0">
                    <img
                      src={resolveImageUrl(item.images?.length ? item.images[0] : 'https://via.placeholder.com/150')}
                      alt={item.name}
                      className="w-full sm:w-32 h-32 rounded-lg object-cover"
                    />
                  </Link>
                  <div className="flex-grow flex flex-col">
                    <div className="flex justify-between items-start">
                      <div>
                        <h2 className="font-bold text-lg text-gray-800">{item.name}</h2>
                        {/* Variant details */}
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-gray-600">
                          {item.variantSize && <span className="px-2 py-0.5 rounded-full border">Size: {item.variantSize}</span>}
                          {item.variantColour && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border">
                              <span className="w-3 h-3 rounded-full border" style={{ background: item.variantColour }} />
                              {item.variantColour}
                            </span>
                          )}
                          {Array.isArray(item.comboColours) && item.comboColours.length > 0 && (
                            <span className="inline-flex items-center gap-1">
                              <span className="text-gray-500">Combo:</span>
                              {item.comboColours.slice(0,4).map((c,i)=>(
                                <span key={i} className="w-3.5 h-3.5 rounded-full border" style={{ background: c }} />
                              ))}
                            </span>
                          )}
                        </div>
                      </div>
                      <button onClick={() => removeFromCart(item.key || item.id)} className="text-gray-400 hover:text-red-500 p-2">
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                    <div className="flex-grow"></div>
                    <div className="flex justify-between items-end mt-4">
                      <div className="flex items-center gap-2">
                        <button onClick={() => updateQuantity(item.key || item.id, item.quantity - 1)} className="p-2 rounded-full bg-gray-100 hover:bg-gray-200">
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="font-bold text-lg w-10 text-center">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.key || item.id, item.quantity + 1)} className="p-2 rounded-full bg-gray-100 hover:bg-gray-200">
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-black text-gray-900">₹{(item.price * item.quantity).toLocaleString()}</p>
                        {item.originalPrice && (
                          <p className="text-sm text-gray-500 line-through">₹{(item.originalPrice * item.quantity).toLocaleString()}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary Section */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sticky top-24">
                <h2 className="text-xl font-black text-gray-800 border-b pb-4 mb-4">Price Details</h2>

                <div className="space-y-3">
                  <div className="flex justify-between text-gray-700">
                    <span>Total MRP</span>
                    <span>₹{(subtotal + totalDiscount).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-green-600">
                    <span>Discount on MRP</span>
                    <span>- ₹{totalDiscount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-gray-700">
                    <span>Shipping Fee</span>
                    <span className={shippingFee === 0 ? 'text-green-600' : ''}>
                      {shippingFee === 0 ? 'FREE' : `₹${shippingFee}`}
                    </span>
                  </div>
                </div>

                <div className="border-t my-4"></div>

                <div className="flex justify-between font-black text-lg text-gray-900">
                  <span>Total Amount</span>
                  <span>₹{totalAmount.toLocaleString()}</span>
                </div>

                <Link to="/checkout">
                  <button className="w-full mt-6 bg-blue-600 text-white font-bold py-4 rounded-lg hover:bg-blue-700 transition-colors shadow-lg">
                    Proceed to Checkout
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;