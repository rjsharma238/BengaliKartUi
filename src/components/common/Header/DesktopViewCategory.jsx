import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { API_BASE_URL } from "../../../utils/constants";
import { resolveImageUrl } from "../../../utils/helpers";

const PORTAL_DROPDOWN_WIDTH = 256; // w-64
const VIEWPORT_PADDING = 8; // keep away from edges
const TRIGGER_GAP = 12; // space between trigger and dropdown

function PortalDropdown({ category, anchorRect, onMouseEnter, onMouseLeave }) {
  if (!anchorRect) return null;

  // Compute fixed position relative to viewport
  const viewportWidth = typeof window !== "undefined" ? window.innerWidth : 0;
  const idealLeft =
    anchorRect.left + anchorRect.width / 2 - PORTAL_DROPDOWN_WIDTH / 2;
  const clampedLeft = Math.max(
    VIEWPORT_PADDING,
    Math.min(
      idealLeft,
      viewportWidth - PORTAL_DROPDOWN_WIDTH - VIEWPORT_PADDING
    )
  );
  const top = anchorRect.bottom + TRIGGER_GAP;

  return createPortal(
    <div
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      style={{
        position: "fixed",
        top: `${top}px`,
        left: `${clampedLeft}px`,
        width: `${PORTAL_DROPDOWN_WIDTH}px`,
        maxWidth: "90vw",
        zIndex: 9999,
      }}
      className="bg-black rounded-lg shadow-xl py-2"
    >
      <div className="px-4 py-2 border-b border-gray-700">
        <h4 className="text-white font-semibold text-sm">{category.name}</h4>
      </div>
      <div className="grid grid-cols-2 gap-1 p-2 max-h-64 overflow-y-auto">
        {category.subcategories.map((subcategory, index) => (
          <Link
            key={index}
            to={`/category/${category._id}?subcategory=${subcategory
              .toLowerCase()
              .replace(/\s+/g, "-")}`}
            className="block px-3 py-2 text-xs text-gray-300 hover:bg-blue-600 hover:text-white rounded-md transition-colors"
          >
            {subcategory}
          </Link>
        ))}
      </div>
    </div>,
    document.body
  );
}

const DesktopViewCategory = () => {
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState(null);
  const [anchorRect, setAnchorRect] = useState(null);
  const [hoveringDropdown, setHoveringDropdown] = useState(false);
  const closeTimer = useRef(null);
  const itemRefs = useRef({});

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/categories`);
        const data = await res.json();
        if (res.ok) {
          setCategories(data.data || []);
        }
      } catch (error) {
        console.error("Failed to fetch categories:", error);
      }
    };
    fetchCategories();
  }, []);

  const openFor = (id) => {
    setActiveCategory(id);
    const el = itemRefs.current[id];
    if (el) {
      setAnchorRect(el.getBoundingClientRect());
    }
  };

  const scheduleClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => {
      if (!hoveringDropdown) {
        setActiveCategory(null);
        setAnchorRect(null);
      }
    }, 120);
  };

  useEffect(() => {
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  // Keep dropdown aligned on resize/scroll and close on Escape
  useEffect(() => {
    const realign = () => {
      if (activeCategory && itemRefs.current[activeCategory]) {
        setAnchorRect(
          itemRefs.current[activeCategory].getBoundingClientRect()
        );
      }
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        setActiveCategory(null);
        setAnchorRect(null);
      }
    };

    window.addEventListener("resize", realign);
    window.addEventListener("scroll", realign, true);
    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("resize", realign);
      window.removeEventListener("scroll", realign, true);
      window.removeEventListener("keydown", onKey);
    };
  }, [activeCategory]);

  return (
    <nav className="hidden md:block">
      <div className="w-full overflow-x-auto scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-transparent">
        <div className="flex justify-start md:justify-center space-x-6 py-4 px-2 min-w-max">
          {categories.map((category) => {
            const isActive = activeCategory === category._id;
            const imageSrc = category.image || `https://via.placeholder.com/150?text=${category.name.charAt(0)}`;
            return (
              <div
                key={category._id}
                ref={(el) => (itemRefs.current[category._id] = el)}
                className="relative group flex-shrink-0"
                onMouseEnter={() => openFor(category._id)}
                onMouseLeave={scheduleClose}
              >
                <Link
                  to={`/category/${category._id}`}
                  className="flex flex-col items-center px-2 text-sm font-medium text-black hover:text-blue-400 transition-colors"
                >
                  <div className="w-20 h-20 mb-2 rounded-full flex items-center justify-center overflow-hidden border-2 border-yellow-500 shadow-sm hover:ring-2 hover:ring-yellow-300">
                    <img
                      src={resolveImageUrl(imageSrc)}
                      alt={category.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="text-xs font-semibold text-center truncate w-20">
                    {category.name}
                  </span>
                </Link>

                {/* {isActive && category.subcategories && (
                  <PortalDropdown
                    category={category}
                    anchorRect={anchorRect}
                    onMouseEnter={() => {
                      if (closeTimer.current) clearTimeout(closeTimer.current);
                      setHoveringDropdown(true);
                    }}
                    onMouseLeave={() => {
                      setHoveringDropdown(false);
                      setActiveCategory(null);
                      setAnchorRect(null);
                    }}
                  />
                )} */}
              </div>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default DesktopViewCategory;
