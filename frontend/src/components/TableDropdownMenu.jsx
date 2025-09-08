import React, { useState, useRef, useEffect } from 'react';
import { BsThreeDotsVertical, BsEye, BsTrash, BsFlag, BsCheckCircle } from 'react-icons/bs';
import { FiUserCheck, FiUserMinus, FiAward } from 'react-icons/fi';

const DropdownMenu = ({ item, onView, onDelete, onStatusChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleMenuToggle = (e) => {
    e.stopPropagation();
    setIsOpen(!isOpen);
  };

  const handleAction = (action, e) => {
    e.stopPropagation();
    setIsOpen(false);
    action(item);
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={handleMenuToggle}
        className="p-1 rounded hover:bg-gray-100 transition-colors text-gray-600 hover:text-gray-900"
      >
        <BsThreeDotsVertical size={18} />
      </button>
      
      {isOpen && (
        <div className="absolute right-0 mt-1 w-48 bg-white rounded-md shadow-lg py-1 z-10 border border-gray-200">
          <button
            onClick={(e) => handleAction(onView, e)}
            className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
          >
            <BsEye className="mr-2" /> View Learner
          </button>
          
          <div className="border-t border-gray-100 my-1"></div>
          
          <div className="px-3 py-1 text-xs text-gray-500 font-medium">Change Status</div>
          
          <button
            onClick={(e) => handleAction(() => onStatusChange(item, 'ACTIVE'), e)}
            className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
          >
            <FiUserCheck className="mr-2 text-green-500" /> Set as Active
          </button>
          
          <button
            onClick={(e) => handleAction(() => onStatusChange(item, 'COMPLETE'), e)}
            className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
          >
            <FiAward className="mr-2 text-blue-500" /> Set as Complete
          </button>
          
          <button
            onClick={(e) => handleAction(() => onStatusChange(item, 'DROPPED-OUT'), e)}
            className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
          >
            <FiUserMinus className="mr-2 text-red-500" /> Set as Dropped Out
          </button>
          
          <div className="border-t border-gray-100 my-1"></div>
          
          <button
            onClick={(e) => handleAction(onDelete, e)}
            className="flex items-center px-4 py-2 text-sm text-red-700 hover:bg-red-100 w-full text-left"
          >
            <BsTrash className="mr-2" /> Delete User
          </button>
        </div>
      )}
    </div>
  );
};

export default DropdownMenu;