// import React, { useState } from 'react';
// import TestManagement from '../showTestInfo';
// import ExamBuilder from '../ExamBuilder';

// function TestsTab() {
//   const [showTest, setShowTest] = useState(false);

//   return (
//     <div className='static flex flex-col h-[calc(100vh-100px)]'>
//       <button 
//         className='flex items-center mt-3 ml-3 w-fit rounded-lg border border-green-500 bg-transparent text-gray-500 hover:text-white hover:bg-green-500 transition-all duration-300 ease-in-out'
//         onClick={() => setShowTest(prev => !prev)}
//       >
//         <span className='text-xs'> {showTest ? "View Exams" : "Build Exam"} </span>
//       </button>

//       <div className="static mt-4">
//         {showTest ? <ExamBuilder /> : <TestManagement />}
//       </div>
//     </div>
//   );
// }

// export default TestsTab;






import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiFileText, FiEdit3, FiEye, FiChevronRight, FiChevronLeft,
  FiGrid, FiList, FiPlus, FiSearch, FiFilter, FiBookOpen,
  FiClipboard, FiCheckCircle, FiClock, FiBarChart2
} from 'react-icons/fi';
import { 
  HiOutlinePencilAlt, HiOutlineEye, HiOutlineDocumentText 
} from "react-icons/hi2";
import { 
  TbFileText, TbFilePencil, TbFileCheck, TbFileStar 
} from "react-icons/tb";
import { BsFileEarmarkText, BsPencilSquare, BsEye } from "react-icons/bs";

import TestManagement from '../showTestInfo';
import ExamBuilder from '../ExamBuilder';

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  }
};

const buttonVariants = {
  hover: { 
    scale: 1.02,
    transition: { duration: 0.2 }
  },
  tap: { 
    scale: 0.98 
  }
};

const contentVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { 
    opacity: 1, y: 0,
    transition: {
      duration: 0.3,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  },
  exit: { 
    opacity: 0, y: -20,
    transition: { duration: 0.2 }
  }
};

function TestsTab() {
  const [showTest, setShowTest] = useState(false);
  const [hovered, setHovered] = useState(false);

  const toggleView = () => {
    setShowTest(prev => !prev);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        .font-sans { font-family: 'Inter', system-ui, sans-serif; }
        .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
        .text-xs { font-size: 0.75rem; line-height: 1rem; }
      `}</style>

      <motion.div 
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="static flex flex-col h-[calc(100vh-100px)] font-sans bg-gradient-to-br from-slate-50 to-teal-50/30"
      >
        {/* Header Section */}
        <motion.div 
          variants={itemVariants}
          className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 p-4 bg-white/70 backdrop-blur-xl border-b border-slate-200 shadow-sm"
        >
          {/* Left side - Title and Stats */}
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-500 to-teal-600 flex items-center justify-center text-white shadow-lg shadow-teal-600/20">
                {showTest ? <FiEdit3 size={24} /> : <FiFileText size={24} />}
              </div>
              <motion.div 
                className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-white"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </div>
            
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                {showTest ? 'Exam Builder' : 'Test Management'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {showTest 
                  ? 'Create and manage exam questions' 
                  : 'View and manage all your tests'}
              </p>
            </div>
          </div>

          {/* Right side - Actions */}
          <div className="flex items-center gap-3">
            {/* View Toggle Button */}
            <motion.button
              variants={buttonVariants}
              whileHover="hover"
              whileTap="tap"
              onHoverStart={() => setHovered(true)}
              onHoverEnd={() => setHovered(false)}
              onClick={toggleView}
              className={`
                relative group flex items-center gap-3 px-5 py-2.5 rounded-xl
                transition-all duration-300 shadow-md
                ${showTest 
                  ? 'bg-gradient-to-r from-teal-600 to-teal-700 text-white hover:from-teal-700 hover:to-teal-800' 
                  : 'bg-white border border-slate-200 text-slate-700 hover:border-teal-300 hover:shadow-lg'
                }
              `}
            >
              {/* Icon */}
              <motion.div
                animate={{ rotate: hovered ? 180 : 0 }}
                transition={{ duration: 0.3 }}
              >
                {showTest ? <FiEye size={16} /> : <FiEdit3 size={16} />}
              </motion.div>

              {/* Text */}
              <span className="text-xs font-medium">
                {showTest ? 'Switch to View Mode' : 'Switch to Build Mode'}
              </span>

              {/* Active indicator */}
              <motion.div 
                className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-12 h-0.5 bg-white/50 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: hovered ? 24 : 0 }}
                transition={{ duration: 0.2 }}
              />
            </motion.button>

            {/* Quick Stats (when in build mode) */}
            {showTest && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="flex items-center gap-2"
              >
                <div className="px-3 py-1.5 bg-slate-100 rounded-lg border border-slate-200">
                  <span className="text-xxs text-slate-500">Questions</span>
                  <span className="ml-2 text-xs font-bold text-teal-600">0</span>
                </div>
                <div className="px-3 py-1.5 bg-slate-100 rounded-lg border border-slate-200">
                  <span className="text-xxs text-slate-500">Duration</span>
                  <span className="ml-2 text-xs font-bold text-amber-600">0m</span>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>

        {/* Main Content Area */}
        <motion.div 
          variants={itemVariants}
          className="static mt-4 flex-1 overflow-hidden"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={showTest ? 'builder' : 'management'}
              variants={contentVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="h-full overflow-auto"
            >
              {showTest ? <ExamBuilder /> : <TestManagement />}
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* Floating Action Button (for mobile) */}
        <motion.div 
          className="fixed bottom-6 right-6 md:hidden"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.3 }}
        >
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={toggleView}
            className="w-14 h-14 rounded-full bg-gradient-to-r from-teal-600 to-teal-700 text-white shadow-lg shadow-teal-600/30 flex items-center justify-center"
          >
            {showTest ? <FiEye size={24} /> : <FiEdit3 size={24} />}
          </motion.button>
        </motion.div>

        {/* Bottom Navigation (optional) */}
        <motion.div 
          variants={itemVariants}
          className="hidden md:flex items-center justify-center gap-2 mt-4 pb-2"
        >
          <div className="flex items-center gap-1 px-3 py-1.5 bg-slate-100 rounded-full">
            <div className={`w-2 h-2 rounded-full ${showTest ? 'bg-teal-500' : 'bg-slate-300'}`} />
            <span className="text-xxs text-slate-600">Build Mode</span>
          </div>
          <FiChevronRight className="w-3 h-3 text-slate-400" />
          <div className="flex items-center gap-1 px-3 py-1.5 bg-slate-100 rounded-full">
            <div className={`w-2 h-2 rounded-full ${!showTest ? 'bg-teal-500' : 'bg-slate-300'}`} />
            <span className="text-xxs text-slate-600">View Mode</span>
          </div>
        </motion.div>
      </motion.div>
    </>
  );
}

export default TestsTab;