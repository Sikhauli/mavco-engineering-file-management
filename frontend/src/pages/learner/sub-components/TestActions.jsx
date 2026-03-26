

  // const TestActions = ({ test }) => {
  //   const [isOpen, setIsOpen] = useState(false);
  
  //   return (
  //     <div className="relative">
  //       <button 
  //         onClick={(e) => {
  //           e.stopPropagation();
  //           setIsOpen(!isOpen);
  //         }}
  //         className="text-gray-400 hover:text-gray-600 p-1"
  //       >
  //         <BsThreeDotsVertical />
  //       </button>
        
  //       {isOpen && (
  //         <div className="absolute right-0 bottom-full mb-2 w-48 bg-white rounded-md shadow-lg z-10 border border-gray-200">
  //           <div className="py-1">
  //             <button 
  //               onClick={(e) => {
  //                 e.stopPropagation();
  //                 handleEdit(test);
  //                 setIsOpen(false);
  //               }}
  //               className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
  //             >
  //               <BsPencil className="mr-2" /> Edit
  //             </button>
  //             <button 
  //               onClick={(e) => {
  //                 e.stopPropagation();
  //                 confirmAlert({
  //                   title: 'Confirm Delete',
  //                   message: 'Are you sure you want to delete this test?',
  //                   buttons: [
  //                     {
  //                       label: 'Delete',
  //                       onClick: () => {
  //                         API.delete(`${EXAM_ENDPOINTS.delete}${test._id}`)
  //                           .then(() => {
  //                             enqueueSnackbar('Test deleted successfully', { variant: "success" });
  //                             fetchTest();
  //                           })
  //                           .catch(error => {
  //                             enqueueSnackbar('Failed to delete test', { variant: "error" });
  //                           });
  //                       }
  //                     },
  //                     {
  //                       label: 'Cancel',
  //                       onClick: () => {}
  //                     }
  //                   ]
  //                 });
  //                 setIsOpen(false);
  //               }}
  //               className="flex items-center px-4 py-2 text-sm text-red-600 hover:bg-gray-100 w-full text-left"
  //             >
  //               <BsTrash className="mr-2" /> Delete
  //             </button>
  //           </div>
  //         </div>
  //       )}
  //     </div>
  //   );
  // };




  import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiMoreVertical, FiEdit2, FiTrash2, FiCopy, FiArchive,
  FiEye, FiEyeOff, FiCheckCircle, FiXCircle, FiClock,
  FiDownload, FiShare2, FiStar, FiLock, FiUnlock
} from 'react-icons/fi';
import { 
  BsThreeDotsVertical, BsPencil, BsTrash, BsArchive,
  BsEye, BsEyeSlash, BsCheckCircle, BsXCircle
} from 'react-icons/bs';
import { 
  HiOutlineDuplicate, HiOutlineDownload, HiOutlineShare 
} from "react-icons/hi2";
import { TbPinned, TbPinnedOff, TbFileExport } from "react-icons/tb";

// Animation variants
const menuVariants = {
  hidden: { 
    opacity: 0,
    y: 10,
    scale: 0.95,
    transition: { duration: 0.15 }
  },
  visible: { 
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { 
      duration: 0.2,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  },
  exit: { 
    opacity: 0,
    y: 10,
    scale: 0.95,
    transition: { duration: 0.15 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, x: -10 },
  visible: { 
    opacity: 1, x: 0,
    transition: { duration: 0.2 }
  },
  hover: { 
    backgroundColor: 'rgba(20, 184, 166, 0.08)',
    x: 2,
    transition: { duration: 0.15 }
  }
};

const TestActions = ({ 
  test, 
  onEdit, 
  onDelete, 
  onDuplicate, 
  onArchive,
  onToggleVisibility,
  onPin,
  onExport,
  onShare
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const menuRef = useRef(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close on escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    setIsDeleting(true);
    
    // Simulate delete loading state
    setTimeout(() => {
      onDelete(test);
      setIsDeleting(false);
      setIsOpen(false);
    }, 500);
  };

  // Menu item configuration
  const menuItems = [
    {
      label: 'Edit Test',
      icon: FiEdit2,
      onClick: onEdit,
      color: 'text-teal-600',
      hoverColor: 'hover:bg-teal-50',
      shortcut: '⌘E'
    },
    {
      label: 'Duplicate',
      icon: HiOutlineDuplicate,
      onClick: onDuplicate,
      color: 'text-blue-600',
      hoverColor: 'hover:bg-blue-50',
      shortcut: '⌘D'
    },
    {
      label: test?.isVisible ? 'Hide Test' : 'Publish Test',
      icon: test?.isVisible ? FiEyeOff : FiEye,
      onClick: onToggleVisibility,
      color: test?.isVisible ? 'text-amber-600' : 'text-emerald-600',
      hoverColor: test?.isVisible ? 'hover:bg-amber-50' : 'hover:bg-emerald-50',
      shortcut: '⌘H'
    },
    {
      label: test?.isPinned ? 'Unpin Test' : 'Pin Test',
      icon: test?.isPinned ? TbPinnedOff : TbPinned,
      onClick: onPin,
      color: test?.isPinned ? 'text-purple-600' : 'text-slate-600',
      hoverColor: test?.isPinned ? 'hover:bg-purple-50' : 'hover:bg-slate-50',
      shortcut: '⌘P'
    },
    { type: 'divider' },
    {
      label: 'Archive Test',
      icon: FiArchive,
      onClick: onArchive,
      color: 'text-slate-600',
      hoverColor: 'hover:bg-slate-50',
      shortcut: '⌘A'
    },
    {
      label: 'Export Results',
      icon: TbFileExport,
      onClick: onExport,
      color: 'text-emerald-600',
      hoverColor: 'hover:bg-emerald-50',
      shortcut: '⌘X'
    },
    {
      label: 'Share Test',
      icon: FiShare2,
      onClick: onShare,
      color: 'text-blue-600',
      hoverColor: 'hover:bg-blue-50',
      shortcut: '⌘S'
    },
    { type: 'divider' },
    {
      label: 'Delete Test',
      icon: FiTrash2,
      onClick: handleDeleteClick,
      color: 'text-red-600',
      hoverColor: 'hover:bg-red-50',
      shortcut: '⌘⌫',
      destructive: true
    }
  ];

  return (
    <div className="relative" ref={menuRef}>
      {/* Trigger Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(!isOpen);
        }}
        className={`
          relative p-2 rounded-lg transition-all duration-200
          ${isOpen 
            ? 'bg-teal-100 text-teal-600' 
            : 'text-slate-400 hover:text-teal-600 hover:bg-teal-50'
          }
        `}
        aria-label="Test actions"
        aria-expanded={isOpen}
      >
        <BsThreeDotsVertical size={16} />
        
        {/* Active indicator dot */}
        {isOpen && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute top-1 right-1 w-1.5 h-1.5 bg-teal-600 rounded-full"
          />
        )}
      </motion.button>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            variants={menuVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="absolute right-0 bottom-full mb-2 w-64 bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden z-50"
          >
            {/* Header */}
            <div className="px-4 py-2.5 bg-gradient-to-r from-slate-50 to-white border-b border-slate-200">
              <p className="text-xs font-medium text-slate-700">Test Actions</p>
              <p className="text-xxs text-slate-400 mt-0.5">{test?.title || 'Untitled Test'}</p>
            </div>

            {/* Menu Items */}
            <div className="py-1 max-h-96 overflow-y-auto">
              {menuItems.map((item, index) => {
                if (item.type === 'divider') {
                  return (
                    <div key={`divider-${index}`} className="my-1 border-t border-slate-100" />
                  );
                }

                const Icon = item.icon;
                
                return (
                  <motion.button
                    key={item.label}
                    variants={itemVariants}
                    whileHover="hover"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!item.destructive || window.confirm('Are you sure?')) {
                        item.onClick?.(test);
                        if (!item.destructive) {
                          setIsOpen(false);
                        }
                      }
                    }}
                    className={`
                      w-full flex items-center justify-between px-4 py-2.5
                      transition-all duration-150 group
                      ${item.color} ${item.hoverColor}
                      ${item.destructive ? 'font-medium' : ''}
                    `}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon size={16} className="flex-shrink-0" />
                      <span className="text-xs font-medium">{item.label}</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {item.destructive && (
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="w-1.5 h-1.5 bg-red-500 rounded-full"
                        />
                      )}
                      <span className="text-xxs text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
                        {item.shortcut}
                      </span>
                    </div>

                    {/* Loading state for delete */}
                    {isDeleting && item.destructive && (
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: '100%' }}
                        className="absolute inset-0 bg-red-500/10"
                      />
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* Footer with keyboard shortcuts hint */}
            <div className="px-4 py-2 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xxs text-slate-400">
              <span>Press Esc to close</span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-xxs">⌘</kbd>
                <span>+ key</span>
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TestActions;