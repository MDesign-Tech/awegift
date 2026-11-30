"use client";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import { FaChevronDown } from "react-icons/fa";

interface ColorProps {
  colors?: Array<{ title: string; base: string }>;
}

const Color = ({ colors = [] }: ColorProps) => {
  const [isOpen, setIsOpen] = useState(false); // Collapsed by default
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentColor = searchParams.get("color");

  const handleColorClick = (color: string) => {
    const current = new URLSearchParams(Array.from(searchParams.entries()));
    current.set("color", color);
    const search = current.toString();
    const query = search ? `?${search}` : "";
    router.push(`/products${query}`);
  };

  return (
    <div className="w-full">
      {/* Accordion Header */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between py-3 px-0 text-left focus:outline-none group"
      >
        <h3 className="text-lg font-semibold text-gray-900 group-hover:text-theme-color transition-colors">
          Color
        </h3>
        <motion.div animate={{ rotate: isOpen ? 180 : 0 }}>
          <FaChevronDown />
        </motion.div>
      </button>

      {/* Accordion Content */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="pt-2 pb-4">
              <div className="space-y-2">
                {colors.map((color, index) => {
                  const isActive = currentColor === color.title;
                  return (
                    <div key={index} className="flex items-center">
                      <input
                        type="radio"
                        id={`color-${color.title}`}
                        name="color"
                        checked={isActive}
                        onChange={() => handleColorClick(color.title)}
                        className="w-4 h-4 text-theme-color bg-gray-100 border-gray-300 focus:ring-theme-color focus:ring-2 accent-theme-color"
                      />
                      <button
                        onClick={() => handleColorClick(color.title)}
                        className="ml-2 text-sm font-medium text-gray-900 hover:text-theme-color transition-colors flex-1 flex items-center gap-2 text-left"
                      >
                        <span
                          style={{ background: color.base }}
                          className="w-3 h-3 rounded-full border border-gray-300"
                        ></span>
                        {color.title}
                      </button>
                    </div>
                  );
                })}
                {colors.length === 0 && (
                  <div className="text-gray-400 italic text-sm">
                    No colors available
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Color;
