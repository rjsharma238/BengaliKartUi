import React from "react";
import MobileViewCategory from "./MobileViewCategory";

const Navbar = ({ isOpen, onClose }) => {
  return (
    <>
      <MobileViewCategory isOpen={isOpen} onClose={onClose} />
    </>
  );
};

export default Navbar;
