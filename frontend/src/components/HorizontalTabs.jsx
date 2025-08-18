import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

import { RxDividerVertical } from "react-icons/rx";

const HorizontalTabs = ({ tabs, activeTab, onTabChange, iconComponents }) => {

  const tabsRef = useRef([]);
  const [selectorStyle, setSelectorStyle] = useState({ width: 0, left: 0 });
  const [showTabs, setShowTabs] = useState(true);
  const lastScrollY = useRef(0);

  const activeIndex = tabs.findIndex(tab => tab.id === activeTab);

  // Update tab selector style on resize or tab change
  useEffect(() => {
    const updateSelector = () => {
      const tab = tabsRef.current[activeIndex];
      if (tab) {
        setSelectorStyle({
          width: tab.offsetWidth,
          left: tab.offsetLeft,
        });
      }
    };

    updateSelector();
    window.addEventListener('resize', updateSelector);
    return () => window.removeEventListener('resize', updateSelector);
  }, [activeIndex, tabs]);

  // Scroll direction tracking
  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;

      if (currentY > lastScrollY.current + 10) {
        // Scrolling down
        setShowTabs(true);
      } else if (currentY < lastScrollY.current - 10) {
        // Scrolling up
        setShowTabs(false);
      }

      lastScrollY.current = currentY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <motion.div
      initial={{ y: 0 }}
      animate={{ y: showTabs ? 0 : -100 }}
      transition={{ type: 'tween', duration: 0.3 }}
      className="sticky top-0 z-30 bg-transparent"
    >
      <div className="main dark:text-white text-center font-inter flex justify-start py-4 px-2">
        <div className="relative inline-flex border border-green-500 p-1 rounded-xl overflow-hidden user-select-none">
          {/* Animated tab background */}
          <motion.div
            className="absolute top-1 bottom-1 bg-green-800 rounded-lg z-0"
            animate={selectorStyle}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
          />
          {tabs.map((tab, index) => {
            const Icon = iconComponents[tab.icon];
            const isLast = index === tabs.length - 1;
            return (
              <div key={tab.id} className="flex items-center text-gray-700">
                <div
                  ref={el => (tabsRef.current[index] = el)}
                  onClick={() => onTabChange(tab.id)}
                  className={`relative z-10 flex items-center gap-2 px-5 py-2 text-sm font-medium cursor-pointer transition-colors duration-300 ${
                    activeTab === tab.id ? 'text-[#dcddde]' : 'text-[#72767d]'
                  }`}
                >
                  <Icon className="text-base" />
                  <span>{tab.name}</span>
                </div>

                {!isLast && (
                  <div className="flex items-center h-full px-1">
                    <RxDividerVertical className="text-gray-600 h-5 w-auto" />
                  </div>
                )}
              </div>
            );
          })} 
        </div>
      </div>
    </motion.div>
  );
};

export default HorizontalTabs;
