import React, { useEffect, useMemo, useState } from "react";
import {
  Star,
  Heart,
  Share2,
  Truck,
  Shield,
  RotateCcw,
  Plus,
  Minus,
  ShoppingCart,
  BadgeCheck,
} from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import { useProducts } from "../../context/ProductContext";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { useAuth } from "../../context/AuthContext";
import { resolveImageUrl } from "../../utils/helpers";
import PersonalizedGiftForm from "../../components/customer/PersonalizedGiftForm";

export default function ProductDetail() {
  const { productId } = useParams();
  const navigate = useNavigate();

  // Product context
  const {
    product,
    products: allProducts,
    loading,
    error,
    fetchProductById,
    fetchProducts,
  } = useProducts();

  // Cart and wishlist
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();

  // Auth
  const { isAuthenticated } = useAuth();

  // UI State
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [showDeliveryDetails, setShowDeliveryDetails] = useState(false);
  const [similarProducts, setSimilarProducts] = useState([]);
  const [cartAdded, setCartAdded] = useState(false);
  const [descExpanded, setDescExpanded] = useState(false);
  const [showRate, setShowRate] = useState(false);
  // Combo Tshirts: allow selecting 4 colors
  const [selectedComboColors, setSelectedComboColors] = useState([]);

  // Fetch product
  useEffect(() => {
    if (productId) {
      fetchProductById(productId);
      setSelectedImage(0);
      setQuantity(1);
    }
  }, [productId, fetchProductById]);

  const p = product || {};
  const id = p.id ?? p._id ?? productId;

  // Precompute images list
  const imagesList = useMemo(() => {
    if (Array.isArray(p.images) && p.images.length) return p.images;
    if (p.thumbnail) return [p.thumbnail];
    return ["https://via.placeholder.com/800x800.png?text=Product"];
  }, [p.images, p.thumbnail]);

  // Initialize color/size once product is available
  useEffect(() => {
    const firstColour = Array.isArray(p.colours) && p.colours.length ? p.colours[0] : "";
    const firstSize = Array.isArray(p.sizes) && p.sizes.length ? p.sizes[0] : "";
    setSelectedColor(firstColour || "");
    setSelectedSize(firstSize || "");
  }, [p.colours, p.sizes]);

  // Fetch similar products by category
  useEffect(() => {
    const categoryId = p?.category?._id || p?.category;
    if (!categoryId) return;

    let cancelled = false;
    (async () => {
      const res = await fetchProducts({ categoryId, limit: 12 });
      const list = (res?.data || allProducts || [])
        .filter((item) => (item.id || item._id) !== id)
        .slice(0, 8);
      if (!cancelled) setSimilarProducts(list);
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p?.category, id]);

  // Derived values
  const price = Number(p.price ?? 0);
  const originalPrice =
    p.originalPrice != null ? Number(p.originalPrice) : undefined;
  const discount =
    originalPrice && originalPrice > price
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : 0;

  const reviewsArray = Array.isArray(p.reviews) ? p.reviews : [];
  const computedAvg =
    reviewsArray.length > 0
      ? Math.round(
        (reviewsArray.reduce((sum, r) => sum + Number(r.rating || 0), 0) / reviewsArray.length) * 10
      ) / 10
      : 0;
  const ratingValue = Number(p.rating ?? p.ratingAverage ?? computedAvg ?? 0);
  const reviewsCount = Number(p.reviewCount ?? p.ratingCount ?? reviewsArray.length ?? 0);
  const ratingBreakdown = [5, 4, 3, 2, 1].map(
    (star) => reviewsArray.filter((r) => Number(r.rating) === star).length
  );

  const inStock = (p.inStock ?? p.isInStock ?? true) === true;
  const stock = p.stock ?? undefined;

  const wishlisted = isInWishlist(id);

  const handleQuantityChange = (type) => {
    if (type === "increase") {
      if (stock != null && quantity >= Number(stock)) return;
      setQuantity((prev) => prev + 1);
    } else if (type === "decrease" && quantity > 1) {
      setQuantity((prev) => prev - 1);
    }
  };

  const handleAddToCart = () => {
    // If combo category, enforce exact selection by subcategory count
    if (isComboCategory && selectedComboColors.length !== comboCount) {
      alert(`Please select exactly ${comboCount} color(s) for the combo (selected ${selectedComboColors.length}/${comboCount}).`);
      return;
    }
    const payload = {
      ...p,
      id: p?.id ?? p?._id,
      variantSize: selectedSize || undefined,
      variantColour: selectedColor || undefined,
      comboColours: isComboCategory ? selectedComboColors : undefined,
      quantity,
    };
    addToCart(payload);
    setCartAdded(true);
  };

  const handleBuyNow = () => {
    // If combo category, enforce exact selection by subcategory count
    if (isComboCategory && selectedComboColors.length !== comboCount) {
      alert(`Please select exactly ${comboCount} color(s) for the combo (selected ${selectedComboColors.length}/${comboCount}).`);
      return;
    }
    const singleItem = {
      ...(p || {}),
      id: p?.id ?? p?._id,
      quantity,
      variantSize: selectedSize || undefined,
      variantColour: selectedColor || undefined,
      comboColours: isComboCategory ? selectedComboColors : undefined,
    };
    navigate("/checkout", { state: { singleItem } });
  };

  const toggleWishlist = () => {
    if (!id) return;
    if (wishlisted) removeFromWishlist(id);
    else addToWishlist(p);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white dark:bg-gray-900">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-900 flex items-center justify-center p-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-8 border border-gray-200 dark:border-gray-700 shadow-lg max-w-md w-full text-center">
          <h2 className="text-2xl font-bold text-red-600 dark:text-red-500 mb-2">
            Unable to load product
          </h2>
          <p className="text-gray-700 dark:text-gray-300 mb-6">{String(error)}</p>
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="px-5 py-2 rounded-lg font-semibold bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200"
            >
              Go Back
            </button>
            <button
              onClick={() => fetchProductById(productId)}
              className="px-5 py-2 rounded-lg font-semibold text-white bg-blue-600 hover:bg-blue-700"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Color view model from p.colours (string name or hex)
  const colorOptions = Array.isArray(p.colours)
    ? p.colours.map((c) => ({
      name: String(c),
      value: String(c),
      color: String(c), // if hex or named CSS color
    }))
    : [];
 
  const sizeOptions = Array.isArray(p.sizes) ? p.sizes : [];
  const catLower = String(p?.category?.name || p?.category || "").toLowerCase();
  const isComboCategory = catLower.includes("combo");
  const comboCount = (() => {
    const m = String(p?.subcategory || "").match(/(\d+)/);
    return m ? Math.max(1, parseInt(m[1], 10)) : 4;
  })();

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      {/* Breadcrumb */}
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
          <button onClick={() => navigate("/")} className="hover:underline">
            HOME
          </button>
          <span className="mx-2">{'>'}</span>
          <span>{p?.category?.name || "CATEGORY"}</span>
          <span className="mx-2">{'>'}</span>
          <span className="text-gray-900 dark:text-white">
            {p?.name || "PRODUCT"}
          </span>
        </div>
      </div>

      <div className="container mx-auto px-4 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Left: Image Gallery */}
          <div className="space-y-4">
            {/* Main Image */}
            <div className="relative bg-gray-50 dark:bg-gray-800 rounded-xl overflow-hidden">
              <img
                src={resolveImageUrl(imagesList[selectedImage])}
                alt={p?.name || "Product"}
                className="w-full h-96 lg:h-[500px] object-contain bg-white dark:bg-gray-900"
              />
              {discount > 0 && (
                <div className="absolute top-4 left-4 bg-green-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                  Trending
                </div>
              )}
              <button
                onClick={toggleWishlist}
                className="absolute top-4 right-4 w-10 h-10 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center shadow-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                title={wishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
              >
                <Heart
                  size={20}
                  className={`${wishlisted
                    ? "text-red-500 fill-red-500"
                    : "text-gray-600 dark:text-gray-400"
                    }`}
                />
              </button>
            </div>

            {/* Thumbnail Images */}
            <div className="flex gap-4 overflow-x-auto">
              {imagesList.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${selectedImage === index
                    ? "border-blue-500 shadow-lg"
                    : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
                    }`}
                >
                  <img
                    src={resolveImageUrl(image)}
                    alt={`Product ${index + 1}`}
                    className="w-full h-full object-contain bg-white dark:bg-gray-900"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Right: Product Details */}
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white mb-2">
                {p?.name}
              </h1>

              {/* Price Section */}
              <div className="flex items-center gap-4 mb-4">
                <span className="text-3xl font-bold text-gray-900 dark:text-white">
                  ₹{price}
                </span>
                {originalPrice != null && originalPrice > price && (
                  <>
                    <span className="text-xl text-gray-500 line-through">
                      ₹{originalPrice}
                    </span>
                    <span className="bg-red-100 text-red-600 px-2 py-1 rounded text-sm font-semibold">
                      {discount}% OFF
                    </span>
                  </>
                )}
              </div>

              {/* Rating */}
              <div className="flex items-center gap-2 mb-6">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={16}
                      className={
                        i < Math.floor(ratingValue)
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-gray-300"
                      }
                    />
                  ))}
                </div>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  ({reviewsCount} reviews)
                </span>
              </div>

              {/* Description with Read More */}
              <div className="mt-4">
                <h3 className="text-lg font-semibold mb-2">Description</h3>
                {(() => {
                  const full = String(p?.description || "No description available.");
                  const limit = 220;
                  const needsToggle = full.length > limit;
                  const shown = descExpanded ? full : full.slice(0, limit);
                  return (
                    <>
                      <p className="text-gray-700 dark:text-gray-300 whitespace-pre-line">
                        {shown}
                        {(!descExpanded && needsToggle) && '...'}
                      </p>
                      {needsToggle && (
                        <button
                          onClick={() => setDescExpanded((v) => !v)}
                          className="mt-2 text-sm font-semibold text-blue-600 hover:underline"
                          type="button"
                        >
                          {descExpanded ? 'Read less' : 'Read more'}
                        </button>
                      )}
                    </>
                  );
                })()}
              </div>
            </div>

            {/* Color Selection - pill chips like reference */}
            {colorOptions.length > 0 && !isComboCategory && (
              <div>
                <h3 className="text-lg font-semibold mb-3">Color</h3>
                <div className="flex flex-wrap gap-3">
                  {colorOptions.map((c) => (
                    <button
                      key={c.value}
                      onClick={() => setSelectedColor(c.value)}
                      className={`w-8 h-8 rounded-full border-2 transition-all flex items-center justify-center
                        ${selectedColor === c.value
                          ? 'ring-2 ring-offset-2 dark:ring-offset-gray-900 ring-blue-500'
                          : 'border-gray-300 dark:border-gray-600'
                        }`}
                      title={c.name}
                      type="button"
                    >
                      <span className="w-full h-full rounded-full border border-white/20" style={{ backgroundColor: c.color }}></span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {/* Combo category - choose N colors based on subcategory like "2 combo", "3 combo" etc. */}
            {colorOptions.length > 0 && isComboCategory && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-semibold">Choose {comboCount} Colors</h3>
                  <span className="text-sm text-gray-600">{selectedComboColors.length}/{comboCount} selected</span>
                </div>
                <div className="flex flex-wrap gap-3">
                  {colorOptions.map((c) => {
                    const active = selectedComboColors.includes(c.value);
                    const disabled = !active && selectedComboColors.length >= comboCount;
                    return (
                      <button
                        key={c.value}
                        onClick={() => {
                          setSelectedComboColors((prev) => {
                            if (prev.includes(c.value)) return prev.filter((v) => v !== c.value);
                            if (prev.length >= comboCount) return prev;
                            return [...prev, c.value];
                          });
                        }}
                        disabled={disabled}
                        className={`relative w-9 h-9 rounded-full border-2 transition-all flex items-center justify-center
                          ${active ? 'ring-2 ring-blue-500 border-blue-500' : 'border-gray-300 dark:border-gray-600'}
                          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                        title={c.name}
                        type="button"
                      >
                        <span className="w-full h-full rounded-full border border-white/20" style={{ backgroundColor: c.color }}></span>
                        {active && (
                          <span className="absolute -bottom-2 text-[10px] bg-blue-600 text-white rounded px-1">✓</span>
                        )}
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-gray-500 mt-2">Select exactly {comboCount} color(s). These will be saved with your order.</p>
              </div>
            )}

            {/* Size Selection - pill chips like reference */}
            {sizeOptions.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-semibold">Size</h3>
                </div>
                <div className="flex flex-wrap gap-3">
                  {sizeOptions.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`px-4 py-2 rounded-xl border-2 text-sm font-semibold transition-all
                        ${selectedSize === size
                          ? "bg-black text-white border-black"
                          : "bg-white text-gray-800 dark:text-gray-200 border-gray-300 dark:border-gray-600 hover:border-gray-400"
                        }`}
                      type="button"
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity Selector */}
            <div>
              <h3 className="text-lg font-semibold mb-3">Quantity</h3>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleQuantityChange("decrease")}
                  className="w-10 h-10 rounded-lg border border-gray-300 dark:border-gray-600 flex items-center justify-center hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  aria-label="Decrease quantity"
                >
                  <Minus size={16} />
                </button>
                <span className="w-12 text-center font-medium">{quantity}</span>
                <button
                  onClick={() => handleQuantityChange("increase")}
                  className="w-10 h-10 rounded-lg border border-gray-300 dark:border-gray-600 flex items-center justify-center hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  aria-label="Increase quantity"
                >
                  <Plus size={16} />
                </button>
                {typeof stock === "number" && (
                  <span className="text-sm text-gray-500">
                    Available: {stock}
                  </span>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 pt-4">
              {!cartAdded ? (
                <>
                  <button
                    onClick={handleAddToCart}
                    disabled={!inStock}
                    className="flex-1 bg-black text-white py-3 px-6 rounded-lg font-semibold hover:bg-gray-800 transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    ADD TO CART
                  </button>
                  <button
                    onClick={handleBuyNow}
                    disabled={!inStock}
                    className="flex-1 bg-yellow-400 text-black py-3 px-6 rounded-lg font-semibold hover:bg-yellow-300 transition-colors disabled:opacity-60"
                  >
                    BUY NOW
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={handleBuyNow}
                    disabled={!inStock}
                    className="flex-1 bg-yellow-400 text-black py-3 px-6 rounded-lg font-semibold hover:bg-yellow-300 transition-colors disabled:opacity-60"
                  >
                    BUY NOW
                  </button>
                  <button
                    onClick={() => navigate('/cart')}
                    className="flex-1 bg-emerald-100 text-emerald-800 py-3 px-6 rounded-lg font-semibold hover:bg-emerald-200 transition-colors"
                    title="View Cart"
                  >
                    VIEW CART
                  </button>
                </>
              )}
            </div>

            {/* Delivery Info */}
            <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-medium">Check Delivery Date:</span>
                <button
                  onClick={() => setShowDeliveryDetails(!showDeliveryDetails)}
                  className="text-blue-600 hover:underline"
                >
                  {showDeliveryDetails ? "Hide" : "Check"}
                </button>
              </div>

              {showDeliveryDetails && (
                <div className="text-sm text-gray-700 dark:text-gray-300">
                  Delivery typically within 3-5 business days to your location.
                </div>
              )}

              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <Truck size={16} />
                <span>Free Shipping</span>
              </div>

              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <Shield size={16} />
                <span>Cash On Delivery Available</span>
              </div>
            </div>

            {/* Reward Points */}
            <div className="bg-gradient-to-r from-orange-100 to-red-100 dark:from-orange-900 dark:to-red-900 p-4 rounded-lg">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🎁</span>
                <span className="font-semibold text-orange-800 dark:text-orange-200">
                  You will get 10% reward points on this order.
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Trust badges - one row like reference */}
        <div className="mb-8 py-5 border-t border-gray-200 dark:border-gray-700">
          <div className="flex flex-row items-center justify-between gap-4 text-xs sm:text-sm">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                <RotateCcw size={18} className="text-yellow-500" />
              </div>
              <div className="font-semibold text-gray-900 dark:text-white uppercase tracking-wide">
                7 Days Return
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                <ShoppingCart size={18} className="text-yellow-500" />
              </div>
              <div className="font-semibold text-gray-900 dark:text-white uppercase tracking-wide">
                Cash on Delivery
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                <BadgeCheck size={18} className="text-yellow-500" />
              </div>
              <div className="font-semibold text-gray-900 dark:text-white uppercase tracking-wide">
                100% Genuine Product
              </div>
            </div>
          </div>
        </div>

        {/* Personalized Gift Form for Gift Items */}
        {(() => {
          const categoryName = p?.category?.name || '';
          if (categoryName.toLowerCase().includes('gift')) {
            return (
              <div className="mt-12">
                <PersonalizedGiftForm />
              </div>
            );
          }
          return null;
        })()}

        {/* Similar Products */}
        <div>
          <h2 className="text-2xl font-bold mb-6">SIMILAR PRODUCTS</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {similarProducts.map((item) => {
              const img =
                (Array.isArray(item.images) && item.images[0]) ||
                item.thumbnail ||
                "https://via.placeholder.com/400x400.png?text=Product";
              const op = item.originalPrice ?? 0;
              const pr = item.price ?? 0;
              const disc = op > pr ? Math.round(((op - pr) / op) * 100) : 0;
              return (
                <div
                  key={item.id || item._id}
                  className="group cursor-pointer"
                  onClick={() => navigate(`/product/${item.id || item._id}`)}
                  role="button"
                  tabIndex={0}
                >
                  <div className="relative bg-gray-50 dark:bg-gray-800 rounded-xl overflow-hidden mb-3">
                    <img
                      src={resolveImageUrl(img)}
                      alt={item.name}
                      className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {disc > 0 && (
                      <div className="absolute top-3 left-3 bg-green-500 text-white px-2 py-1 rounded text-xs font-medium">
                        Trending
                      </div>
                    )}
                    <div className="absolute bottom-3 left-3 bg-black bg-opacity-70 text-white px-2 py-1 rounded text-sm font-medium">
                      Oversized Fit
                    </div>
                  </div>
                  <h3 className="font-semibold text-sm mb-2 group-hover:text-blue-600 transition-colors">
                    {item.name}
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className="font-bold">₹{pr}</span>
                    {op > pr && (
                      <>
                        <span className="text-sm text-gray-500 line-through">
                          ₹{op}
                        </span>
                        <span className="text-xs text-red-600 font-medium">
                          ({disc}% off)
                        </span>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
            {similarProducts.length === 0 && (
              <div className="text-gray-500">No similar products found.</div>
            )}
          </div>
        </div>
        {/* Reviews Section */}
        <div className="mt-16" id="reviews">
          <div className="text-center mb-6">
            <h2 className="text-3xl lg:text-4xl font-black text-gray-900 dark:text-white mb-1">
              See Product Reviews
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              What customers say about this product
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 mb-10">
            {/* Rating summary with bars and RATE button */}
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700 shadow-md">
              <div className="text-4xl font-black text-gray-900 dark:text-white">{ratingValue || 0}</div>
              <div className="flex items-center gap-1 mt-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={16} className={i < Math.round(ratingValue) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"} />
                ))}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">{reviewsCount} ratings</div>

              <div className="mt-6 space-y-2">
                {[5, 4, 3, 2, 1].map((star, idx) => {
                  const count = ratingBreakdown[idx];
                  const pct = reviewsCount ? Math.round((count / reviewsCount) * 100) : 0;
                  return (
                    <div key={star} className="flex items-center gap-3">
                      <div className="w-8 text-xs font-semibold text-gray-700 dark:text-gray-300">{star}★</div>
                      <div className="flex-1 h-2 rounded bg-gray-200 dark:bg-gray-700 overflow-hidden">
                        <div className="h-full bg-green-500" style={{ width: `${pct}%` }} />
                      </div>
                      <div className="w-10 text-xs text-gray-600 dark:text-gray-400 text-right">{pct}%</div>
                    </div>
                  );
                })}
              </div>

              <button
                onClick={() => {
                  if (!isAuthenticated) {
                    const redirect = `${window.location.pathname}#reviews`;
                    navigate(`/auth/login?redirect=${encodeURIComponent(redirect)}`);
                  } else {
                    setShowRate((v) => !v);
                  }
                }}
                className="mt-5 px-4 py-2 border rounded-lg font-bold text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                type="button"
              >
                RATE
              </button>

              {showRate && (
                <div className="mt-6">
                  <h3 className="text-lg font-bold mb-3 text-gray-900 dark:text-white">Add your review</h3>
                  <ReviewForm productId={id} isAuthenticated={isAuthenticated} />
                </div>
              )}
            </div>

            {/* Reviews List */}
            <div className="lg:col-span-2 space-y-6">
              {(Array.isArray(p.reviews) ? p.reviews : []).map((review, idx) => (
                <div
                  key={idx}
                  className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700 shadow-md"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                        {(review.name || review.user?.name || "A").toString().charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-bold text-gray-900 dark:text-white">
                          {review.name || review.user?.name || "Anonymous"}
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">Verified Purchase</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          size={16}
                          className={i < Number(review.rating || 0) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{review.comment}</p>
                </div>
              ))}
              {(!p.reviews || p.reviews.length === 0) && (
                <div className="text-gray-500">No reviews yet.</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
/* Review form for product detail page */
function ReviewForm({ productId }) {
  const { addReview, fetchProductById } = useProducts();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [err, setErr] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    if (!comment.trim() || !productId) return;
    setSubmitting(true);
    setErr(null);
    try {
      const res = await addReview(productId, { rating, comment });
      if (!res?.success) throw new Error(res?.error || "Failed to add review");
      setSubmitted(true);
      setComment("");
      setRating(5);
      try { await fetchProductById(productId); } catch (_) { }
      setTimeout(() => setSubmitted(false), 2500);
    } catch (e) {
      setErr(e.message || "Failed to add review");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-6">
      {submitted && (
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 rounded-lg px-4 py-3 flex items-center space-x-2">
          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
          <span className="font-medium">Review submitted successfully!</span>
        </div>
      )}
      {err && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 rounded-lg px-4 py-3">
          {err}
        </div>
      )}

      <div>
        <label className="block text-sm font-bold text-gray-900 dark:text-white mb-3">
          Rating
        </label>
        <select
          value={rating}
          onChange={(e) => setRating(Number(e.target.value))}
          className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 text-gray-900 dark:text-white font-medium"
        >
          {[5, 4, 3, 2, 1].map((r) => (
            <option key={r} value={r}>
              {r} {r === 1 ? "star" : "stars"} {"⭐".repeat(r)}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-bold text-gray-900 dark:text-white mb-3">
          Review
        </label>
        <textarea
          rows={4}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="w-full px-4 py-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 resize-none"
          placeholder="Share your thoughts about this product..."
        />
      </div>

      <button
        type="submit"
        disabled={submitting || !comment.trim()}
        className="group relative w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold py-3 px-8 rounded-lg transition-all duration-300 active:scale-95 shadow-lg"
      >
        <span className="relative z-10 flex items-center justify-center space-x-2">
          {submitting ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Submitting...</span>
            </>
          ) : (
            <>
              <Star className="h-5 w-5" />
              <span>Submit Review</span>
            </>
          )}
        </span>
      </button>
    </form>
  );
}