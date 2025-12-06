import React, { useState, useEffect } from "react";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi";
import { Clipboard, Check } from "lucide-react";
import { API_BASE_URL } from "../../utils/constants";
import { resolveImageUrl } from "../../utils/helpers";

const CouponCarousel = ({ coupons = [] }) => {
    const [currentSlide, setCurrentSlide] = useState(0);
    const [copied, setCopied] = useState(false);

    // Auto slide every 5 sec
    useEffect(() => {
        if (!coupons.length) return;
        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % coupons.length);
            setCopied(false);
        }, 5000);
        return () => clearInterval(timer);
    }, [coupons.length]);

    const nextSlide = () => {
        setCurrentSlide((prev) => (prev + 1) % coupons.length);
        setCopied(false);
    };

    const prevSlide = () => {
        setCurrentSlide((prev) => (prev - 1 + coupons.length) % coupons.length);
        setCopied(false);
    };

    const handleCopy = (code) => {
        navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (!coupons.length) return null;

    const { bgImage, title, subtitle, code } = coupons[currentSlide];

    // Support backend-served uploads by prefixing origin for /uploads paths
    const resolvedBgImage = resolveImageUrl(bgImage);

    return (
        <div className="relative w-full max-w-sm mx-auto">
            {/* Coupon Card */}
            <div className="relative w-72 mx-auto">
                {/* Top Section */}
                <div className="relative rounded-t-2xl overflow-hidden h-32">
                    <img
                        src={resolvedBgImage}
                        alt="Offer background"
                        className="absolute inset-0 w-full h-full object-cover z-0"
                    />
                    <div className="absolute inset-0 flex flex-col justify-center items-center text-center px-4 z-10">
                        <h2 className="text-lg font-bold text-black">{title}</h2>
                        <p className="text-sm text-gray-800 mt-2">{subtitle}</p>
                    </div>
                </div>

                {/* Bottom Coupon CTA */}
                <div className="relative rounded-b-xl overflow-hidden">
                    <div
                        className="absolute bg-white rounded-full w-5 h-5 z-10"
                        style={{ top: "-6px", left: "-10px" }}
                    ></div>
                    <div
                        className="absolute bg-white rounded-full w-5 h-5 z-10"
                        style={{ top: "-6px", right: "-10px" }}
                    ></div>

                    <button
                        onClick={() => handleCopy(code)}
                        className="w-full flex justify-center items-center gap-2 py-3 font-semibold bg-[#FFD232] text-black uppercase relative overflow-hidden rounded-b-xl"
                    >
                        <span className="absolute top-0 left-[-100%] w-1/2 h-full bg-white/40 transform skew-x-12 animate-[shine_1.5s_infinite]" />

                        {!copied ? (
                            <>
                                <span>{code}</span>
                                <Clipboard size={16} />
                            </>
                        ) : (
                            <>
                                <span>Code Copied</span>
                                <Check size={16} />
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Dots indicator */}
            {coupons.length > 1 && (
                <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 flex space-x-2 !my-2">
                    {coupons.map((_, index) => (
                        <button
                            key={index}
                            onClick={() => setCurrentSlide(index)}
                            className={`w-2 h-2 rounded-full transition-all duration-300 ${index === currentSlide
                                ? "bg-black w-3"
                                : "bg-gray-400 hover:bg-gray-600"
                                }`}
                        />
                    ))}
                </div>
            )}

            {/* Shine animation */}
            <style jsx>{`
        @keyframes shine {
          0% {
            left: -100%;
          }
          100% {
            left: 200%;
          }
        }
      `}</style>
        </div>
    );
};

export default CouponCarousel;
