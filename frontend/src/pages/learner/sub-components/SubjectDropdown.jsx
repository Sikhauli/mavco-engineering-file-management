import { useState, useEffect, Fragment } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Listbox, Transition } from "@headlessui/react";
import { 
  BsBook, BsChevronDown, BsSearch, BsX, BsCheckLg,
  BsPlusCircle, BsArrowReturnLeft
} from "react-icons/bs";
import { 
  FiCheck, FiX, FiPlus, FiSearch, FiChevronDown,
  FiBookOpen, FiTag, FiStar
} from "react-icons/fi";
import { HiOutlineSparkles } from "react-icons/hi2";

// Animation variants
const dropdownVariants = {
  hidden: { opacity: 0, y: -10, scale: 0.95 },
  visible: { 
    opacity: 1, y: 0, scale: 1,
    transition: { duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }
  },
  exit: { 
    opacity: 0, y: -10, scale: 0.95,
    transition: { duration: 0.15 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, x: -10 },
  visible: { opacity: 1, x: 0 },
  hover: { 
    scale: 1.02,
    backgroundColor: 'rgba(20, 184, 166, 0.08)',
    transition: { duration: 0.2 }
  }
};

const SubjectDropdown = ({ formData, setFormData, subjects }) => {
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [filteredSubjects, setFilteredSubjects] = useState(subjects);
  const [searchTerm, setSearchTerm] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [recentSubjects, setRecentSubjects] = useState([]);

  // Add "Other..." option to subjects list
  const options = [...subjects, "Other..."];

  // Filter subjects based on search input
  useEffect(() => {
    if (searchTerm) {
      const filtered = subjects.filter(subject =>
        subject.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredSubjects([...filtered, "Other..."]);
    } else {
      setFilteredSubjects(options);
    }
  }, [searchTerm, subjects]);

  // Track recent selections (max 3)
  const addToRecent = (subject) => {
    if (subject && subject !== "Other..." && !recentSubjects.includes(subject)) {
      setRecentSubjects(prev => [subject, ...prev].slice(0, 3));
    }
  };

  const handleSelect = (value) => {
    if (value === "Other...") {
      setShowCustomInput(true);
      setFormData({ ...formData, subject: "" });
      setIsOpen(false);
    } else {
      setFormData({ ...formData, subject: value });
      addToRecent(value);
      setShowCustomInput(false);
      setSearchTerm("");
      setIsOpen(false);
    }
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    setFormData({ ...formData, subject: value });
    if (!showCustomInput) {
      setSearchTerm(value);
    }
  };

  const handleInputBlur = () => {
    if (!formData.subject && !showCustomInput) {
      setSearchTerm("");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && showCustomInput) {
      e.preventDefault();
      if (formData.subject.trim()) {
        addToRecent(formData.subject);
        setShowCustomInput(false);
        setSearchTerm("");
      }
    }
  };

  const clearSelection = () => {
    setFormData({ ...formData, subject: "" });
    setSearchTerm("");
  };

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      className="mb-4"
    >
      <label className="block text-xxs font-medium text-slate-600 uppercase tracking-wider mb-1.5 flex items-center">
        <BsBook className="mr-1.5 text-teal-600" size={12} />
        Subject
        <span className="text-red-500 ml-1">*</span>
      </label>

      {showCustomInput ? (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="relative group"
        >
          <input
            type="text"
            name="subject"
            value={formData.subject}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onBlur={handleInputBlur}
            placeholder="Enter custom subject..."
            className="w-full px-3 py-2.5 pl-9 pr-20 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 placeholder:text-slate-400 transition-all"
            autoFocus
          />
          <BsBook className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-teal-600 transition-colors" size={14} />
          
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
            <span className="text-xxs text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
              ↵ Enter
            </span>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              type="button"
              onClick={() => {
                setShowCustomInput(false);
                setSearchTerm("");
              }}
              className="p-1 rounded-md hover:bg-slate-100 text-slate-400 hover:text-red-600 transition-colors"
              title="Cancel custom input"
            >
              <FiX size={16} />
            </motion.button>
          </div>
        </motion.div>
      ) : (
        <Listbox value={formData.subject} onChange={handleSelect}>
          {({ open }) => (
            <div className="relative">
              <Listbox.Button className="relative w-full cursor-pointer bg-white border border-slate-200 rounded-lg hover:border-teal-300 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all">
                <div className="flex items-center px-3 py-2.5">
                  <BsSearch className="text-slate-400 mr-2" size={14} />
                  <input
                    type="text"
                    value={searchTerm || formData.subject || ""}
                    onChange={handleInputChange}
                    onFocus={() => setIsOpen(true)}
                    placeholder="Search or select subject..."
                    className="w-full outline-none border-none text-sm bg-transparent placeholder:text-slate-400"
                  />
                  {formData.subject && (
                    <motion.button
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        clearSelection();
                      }}
                      className="mr-1 p-1 rounded-md hover:bg-slate-100 text-slate-400 hover:text-red-600"
                    >
                      <FiX size={14} />
                    </motion.button>
                  )}
                  <motion.div
                    animate={{ rotate: open ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <BsChevronDown className="h-3 w-3 text-slate-400" />
                  </motion.div>
                </div>
              </Listbox.Button>

              <AnimatePresence>
                {open && (
                  <Listbox.Options
                    static
                    as={motion.div}
                    variants={dropdownVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    className="absolute z-20 mt-1 max-h-72 w-full overflow-auto rounded-xl bg-white py-2 shadow-xl border border-slate-200 focus:outline-none"
                  >
                    {/* Recent selections section */}
                    {recentSubjects.length > 0 && !searchTerm && (
                      <div className="px-3 py-2">
                        <div className="flex items-center gap-1 mb-2">
                          <HiOutlineSparkles className="text-teal-600" size={12} />
                          <span className="text-xxs font-medium text-slate-500 uppercase tracking-wider">
                            Recent
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1 mb-2">
                          {recentSubjects.map((subject, idx) => (
                            <motion.button
                              key={idx}
                              variants={itemVariants}
                              whileHover="hover"
                              onClick={() => handleSelect(subject)}
                              className="px-2 py-1 bg-teal-50 text-teal-700 rounded-md text-xxs font-medium border border-teal-200 hover:bg-teal-100 transition-colors flex items-center gap-1"
                            >
                              <FiStar size={10} />
                              {subject}
                            </motion.button>
                          ))}
                        </div>
                        <div className="border-b border-slate-100 my-2" />
                      </div>
                    )}

                    {/* Subject list */}
                    {filteredSubjects.length > 0 ? (
                      filteredSubjects.map((subject, idx) => (
                        <Listbox.Option
                          key={idx}
                          value={subject}
                          as={motion.div}
                          variants={itemVariants}
                          whileHover="hover"
                          className={({ active }) =>
                            `relative cursor-pointer select-none py-2.5 px-3 mx-1 rounded-lg transition-colors ${
                              active ? 'bg-teal-50' : ''
                            }`
                          }
                        >
                          {({ selected }) => (
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                {subject === "Other..." ? (
                                  <BsPlusCircle className="text-teal-600" size={14} />
                                ) : (
                                  <BsBook className="text-slate-400" size={14} />
                                )}
                                <span className={`text-sm ${
                                  selected ? 'font-medium text-teal-700' : 'text-slate-700'
                                }`}>
                                  {subject}
                                </span>
                              </div>
                              {selected && (
                                <motion.div
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                >
                                  <FiCheck className="text-teal-600" size={16} />
                                </motion.div>
                              )}
                              {subject === "Other..." && (
                                <span className="text-xxs text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                                  Custom
                                </span>
                              )}
                            </div>
                          )}
                        </Listbox.Option>
                      ))
                    ) : (
                      <motion.div 
                        variants={itemVariants}
                        className="px-4 py-6 text-center"
                      >
                        <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-2">
                          <BsSearch className="text-slate-400" size={16} />
                        </div>
                        <p className="text-sm font-medium text-slate-700 mb-1">No subjects found</p>
                        <p className="text-xxs text-slate-400 mb-3">Try a different search term</p>
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handleSelect("Other...")}
                          className="px-3 py-1.5 bg-teal-600 text-white rounded-lg text-xs font-medium hover:bg-teal-700 transition-colors inline-flex items-center gap-1"
                        >
                          <BsPlusCircle size={12} />
                          Add Custom Subject
                        </motion.button>
                      </motion.div>
                    )}

                    {/* Quick actions footer */}
                    <div className="px-2 py-1.5 border-t border-slate-100 mt-1 bg-slate-50 flex items-center justify-between text-xxs text-slate-400">
                      <div className="flex items-center gap-2">
                        <span className="flex items-center gap-1">
                          <BsArrowReturnLeft size={10} />
                          Select
                        </span>
                        <span className="flex items-center gap-1">
                          <FiX size={10} />
                          Esc
                        </span>
                      </div>
                      <span>{filteredSubjects.length} options</span>
                    </div>
                  </Listbox.Options>
                )}
              </AnimatePresence>
            </div>
          )}
        </Listbox>
      )}

      {/* Helper text */}
      <AnimatePresence>
        {!formData.subject && !showCustomInput && (
          <motion.p
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="text-xxs text-slate-400 mt-1.5 flex items-center gap-1"
          >
            <BsBook size={10} className="text-teal-500" />
            Select from list or type to search
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default SubjectDropdown;