import React, { useState } from "react";
import { Clipboard, Check } from "lucide-react";
import { API_BASE_URL } from "../../utils/constants";

import { resolveImageUrl } from "../../utils/helpers";
export default function CouponCard({ title, subtitle, couponCode, bgImage }) {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(couponCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="relative w-64">
            {/* Top Section */}
            <div className="relative rounded-t-xl overflow-hidden h-32">
                {/* Background Image */}
                <img
                    src={resolveImageUrl(bgImage) || 'https://images.bewakoof.com/web/bg-explore-offer-coupon-1.svg'}
                    alt="Offer background"
                    className="absolute inset-0 w-full h-full object-cover z-0"
                />

                {/* Text Layer */}
                <div className="absolute inset-0 flex flex-col justify-center items-center text-center px-4 z-10">
                    <h2 className="text-lg font-bold text-black">{title}</h2>
                    <p className="text-sm text-gray-800 mt-2">{subtitle}</p>
                </div>
            </div>

            {/* Bottom Coupon CTA */}
            <div className="relative rounded-b-xl overflow-hidden">
                {/* Top-left cutout */}
                <div
                    className="absolute bg-white rounded-full w-5 h-5 z-10"
                    style={{ top: "-8px", left: "-9px" }}
                ></div>

                {/* Top-right cutout */}
                <div
                    className="absolute bg-white  rounded-full w-5 h-5 z-10"
                    style={{ top: "-8px", right: "-9px" }}
                ></div>

                <button
                    onClick={handleCopy}
                    className="w-full flex justify-center items-center gap-2 py-3 font-semibold bg-[#FFD232] text-black uppercase relative overflow-hidden rounded-b-xl"
                >
                    {/* Shine effect */}
                    <span className="absolute top-0 left-[-100%] w-1/2 h-full bg-white/40 transform skew-x-12 animate-[shine_1.5s_infinite]" />

                    {!copied ? (
                        <>
                            <span>{couponCode}</span>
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
}
