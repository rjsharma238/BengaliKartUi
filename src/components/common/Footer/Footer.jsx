import React from "react";
import { useState } from "react";
import { resolveImageUrl } from "../../../utils/helpers";
import {
  ChevronDown,
  ChevronUp,
  Mail,
  Phone,
  MapPin,
  Heart,
} from "lucide-react";

// Data for footer links
const customerServiceLinks = [
  { label: "FAQ", href: "/help#faq" },
  { label: "Returns & Exchanges", href: "/help#returns" },
  { label: "Shipping Information", href: "/help#shipping" },
  { label: "Track Your Order", href: "/help#track-order" },
  { label: "Contact Us", href: "/help#contact" },
];

const informationLinks = [
  { label: "About Us", href: "/help#about" },
  { label: 'Terms & Conditions', href: '/terms-and-conditions' },
  { label: 'Privacy Policy', href: '/privacy-policy' },
  { label: 'Refund & Cancellation', href: '/refund-policy' },
  { label: "Careers", href: "/help" },
];

const mensCategoryLinks = [
  { label: "Top Wear", href: "#" },
  { label: "Men's New Arrivals", href: "#" },
  { label: "Men's T-Shirts", href: "#" },
  { label: "Men's Hoodies & Sweatshirts", href: "#" },
  { label: "Oversized T-Shirts for Men", href: "#" },
  { label: "Men's Long Sleeve T-Shirts", href: "#" },
  { label: "Men's White T-Shirts", href: "#" },
  { label: "Men's Crew Neck T-Shirts", href: "#" },
  { label: "Men's Half Sleeve T-Shirts", href: "#" },
  { label: "Men's Printed T-Shirts", href: "#" },
  { label: "Men's Plain T-shirts", href: "#" },
  { label: "Men's Plus Size T-shirts", href: "#" },
  { label: "Men's Vests", href: "#" },
  { label: "Men's Polo T-Shirts", href: "#" },
  { label: "Men's Plus Size Shirts", href: "#" },
  { label: "Men's Sweaters", href: "#" },
  { label: "Men's Jackets", href: "#" },
  { label: "Men's Combo T-Shirts", href: "#" },
];

const womensCategoryLinks = [
  { label: "Women's Top Wear", href: "#" },
  { label: "Women's New Arrivals", href: "#" },
  { label: "Women's T-Shirts", href: "#" },
  { label: "Women's Fashion Tops", href: "#" },
  { label: "Women's Loose T-Shirts", href: "#" },
  { label: "Women's Tank Tops", href: "#" },
  { label: "Women's Hoodies & Sweatshirts", href: "#" },
  { label: "Women's Dresses", href: "#" },
  { label: "Women's Ethnic Wear", href: "#" },
];

const mobileCoverLinks = [
  { label: "Apple", href: "#" },
  { label: "iPhone 14 Cases & Covers", href: "#" },
  { label: "iPhone 13 Back Covers", href: "#" },
  { label: "Phone Cases & Covers", href: "#" },
  { label: "Samsung Back Covers", href: "#" },
  { label: "iPhone 12 Back Covers Case", href: "#" },
  { label: "iPhone 13 Pro Back Covers", href: "#" },
  { label: "Realme", href: "#" },
  { label: "Samsung", href: "#" },
  { label: "Xiaomi", href: "#" },
  { label: "OnePlus", href: "#" },
];

const Footer = () => {
  const [isExpanded, setIsExpanded] = useState(false);

  const toggleFooter = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <footer className="bg-white px-3">
      {/* Mobile App Download Banner - Only on Mobile */}
      <div className="text-center my-4 mt-1">
        <img
          src="https://api.bengalikart.in/uploads/generated-image_50-1762507106303-609701252.png"
          alt="Download the Bengalikart App"
          className="w-full h-[300px] object-cover rounded-lg"
        />
      </div>

      {/* Collapsible Footer Header */}
      <div className="border border-gray-700 mb-20 md:mb-0">
        <button
          onClick={toggleFooter}
          className="w-full px-4 py-4 text-left text-black !bg-stone-100 transition-colors duration-200 flex items-center justify-between"
        >
          <span className="font-medium text-lg">More about Bengalikart</span>
          {isExpanded ? (
            <ChevronUp className="w-6 h-6 text-gray-400" />
          ) : (
            <ChevronDown className="w-6 h-6 text-gray-400" />
          )}
        </button>

        {/* Expandable Content */}
        <div
          className={`overflow-hidden transition-all duration-300 ease-in-out ${isExpanded ? "max-h-none opacity-100" : "max-h-0 opacity-0"}`}
        >
          <div className="bg-black text-white px-4 py-8">
            <div className="max-w-6xl mx-auto">
              {/* Desktop Layout */}
              <div className="hidden lg:grid lg:grid-cols-4 gap-8 mb-12">
                <h1 className="text-4xl font-black text-yellow-400 mb-6">
                  BengaliKart
                </h1>
                {/* Customer Service */}
                <div>
                  <h4 className="text-lg font-black text-yellow-400 mb-6">
                    Customer Service
                  </h4>
                  <ul className="space-y-3">
                    {customerServiceLinks.map((link) => (
                      <li key={link.label}>
                        <a
                          href={link.href}
                          className="text-gray-400 hover:text-white transition-colors duration-200"
                        >
                          {link.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Information */}
                <div>
                  <h4 className="text-lg font-black text-yellow-400 mb-6">
                    Information
                  </h4>
                  <ul className="space-y-3">
                    {informationLinks.map((link) => (
                      <li key={link.label}>
                        <a
                          href={link.href}
                          className="text-gray-400 hover:text-white transition-colors duration-200"
                        >
                          {link.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Connect With Us */}
                <div>
                  <h4 className="text-lg font-black text-yellow-400 mb-6">
                    Connect With Us
                  </h4>
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <a href="#" className="text-gray-400 hover:text-white">
                        <span className="sr-only">Facebook</span>
                        <svg
                          className="h-8 w-8"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            fillRule="evenodd"
                            d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </a>
                      <a href="#" className="text-gray-400 hover:text-white">
                        <span className="sr-only">Instagram</span>
                        <svg
                          className="h-8 w-8"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            fillRule="evenodd"
                            d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </a>
                      <a href="#" className="text-gray-400 hover:text-white">
                        <span className="sr-only">Twitter</span>
                        <svg
                          className="h-8 w-8"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
                        </svg>
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Mobile Layout */}
              <div className="lg:hidden space-y-8">
                <h1 className="text-3xl font-black text-yellow-400 mb-6">
                  BengaliKart
                </h1>
                {/* Contact Info on Mobile */}
                <div>
                  <h4 className="text-lg font-black text-yellow-400 mb-6">
                    Contact Us
                  </h4>
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3 p-3 rounded-2xl bg-white/5">
                      <MapPin className="h-5 w-5 text-white" />
                      <span className="text-gray-300">
                        Kolkata, West Bengal
                      </span>
                    </div>
                    <div className="flex items-center space-x-3 p-3 rounded-2xl bg-white/5">
                      <Phone className="h-5 w-5 text-white" />
                      <span className="text-gray-300">+91 9876543210</span>
                    </div>
                    <div className="flex items-center space-x-3 p-3 rounded-2xl bg-white/5">
                      <Mail className="h-5 w-5 text-white" />
                      <span className="text-gray-300">
                        support@bengalikart.in
                      </span>
                    </div>
                  </div>
                </div>

                {/* Customer Service */}
                <div>
                  <h4 className="text-lg font-black text-yellow-400 mb-6">
                    Customer Service
                  </h4>
                  <div className="text-gray-300 text-sm flex flex-wrap gap-2">
                    {customerServiceLinks.map((link, index) => (
                      <span key={link.label}>
                        <a href={link.href} className="hover:text-white">
                          {link.label}
                        </a>
                        {index < customerServiceLinks.length - 1 && (
                          <span className="mx-2">|</span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Information */}
                <div>
                  <h4 className="text-lg font-black text-yellow-400 mb-6">
                    Information
                  </h4>
                  <div className="text-gray-300 text-sm flex flex-wrap gap-2">
                    {informationLinks.map((link, index) => (
                      <span key={link.label}>
                        <a href={link.href} className="hover:text-white">
                          {link.label}
                        </a>
                        {index < informationLinks.length - 1 && (
                          <span className="mx-2">|</span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Connect With Us */}
                <div>
                  <h4 className="text-lg font-black text-yellow-400 mb-6">
                    Connect With Us
                  </h4>
                  <div className="flex items-center gap-4">
                    <a href="https://www.facebook.com/share/19YDM5ssQE/" className="text-gray-400 hover:text-white">
                      <svg
                        className="h-8 w-8"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          fillRule="evenodd"
                          d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </a>
                    <a href="https://www.instagram.com/bengalikartofficial?igsh=MXhnc3Z5dzA0dHcxNw==" className="text-gray-400 hover:text-white">
                      <svg
                        className="h-8 w-8"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          fillRule="evenodd"
                          d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </a>
                    <a
                      href="https://wa.me/918447164033"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-400 hover:text-green-500"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-8 w-8"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.472-.149-.67.15-.198.297-.767.966-.94 1.164-.173.198-.347.223-.644.075-.297-.149-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.372-.025-.521-.075-.149-.669-1.611-.916-2.207-.242-.579-.487-.5-.67-.51-.173-.008-.372-.01-.571-.01-.198 0-.52.074-.793.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.626.712.227 1.36.195 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.29.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.896a9.825 9.825 0 012.896 6.994c-.003 5.45-4.437 9.884-9.888 9.884M20.52 3.477A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.946L0 24l6.305-1.654a11.88 11.88 0 005.717 1.459h.005c6.556 0 11.892-5.335 11.894-11.893a11.821 11.821 0 00-3.401-8.435" />
                      </svg>
                    </a>
                  </div>
                </div>
              </div>

              {/* Bottom section */}
              {/* <div className="border-t border-gray-700 pt-8 mt-8">
                <div className="flex flex-col lg:flex-row justify-between items-center space-y-6 lg:space-y-0">
                  <div>
                    Founded with the vision of redefining online shopping, BengaliKart® is a lifestyle and fashion-driven online store that brings together creativity, culture, and convenience. We are not just another e-commerce platform—we are a brand built on the principles of innovation, honesty, and affordability.
                    At BengaliKart®, we celebrate individuality and the vibrant spirit of modern India, while staying rooted in our values. With our ever-growing team and an expanding catalog, we have quickly become a go-to destination for trendy fashion, accessories, and essentials.
                    We believe in direct-to-consumer shopping, cutting out middlemen and delivering high-quality products at pocket-friendly prices. Every product is designed and curated thoughtfully to ensure it is fresh, relevant, and in sync with the latest trends.
                  </div>
                </div>
              </div> */}
            </div>
          </div>
        </div>
      </div>
    </footer >
  );
};

export default Footer;