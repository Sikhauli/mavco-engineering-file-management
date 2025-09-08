import { useState, useEffect } from "react";
import { BsBook, BsChevronDown } from "react-icons/bs";
import { Listbox } from "@headlessui/react";

const SubjectDropdown = ({ formData, setFormData, subjects }) => {
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [filteredSubjects, setFilteredSubjects] = useState(subjects);
  const [searchTerm, setSearchTerm] = useState("");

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

  const handleSelect = (value) => {
    if (value === "Other...") {
      setShowCustomInput(true);
      setFormData({ ...formData, subject: "" });
    } else {
      setFormData({ ...formData, subject: value });
      setShowCustomInput(false);
      setSearchTerm("");
    }
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    setFormData({ ...formData, subject: value });
    // If the user starts typing in the dropdown, show matching options
    if (!showCustomInput) {
      setSearchTerm(value);
    }
  };

  const handleInputBlur = () => {
    // If input is empty after blur, revert to dropdown
    if (!formData.subject && !showCustomInput) {
      setSearchTerm("");
    }
  };

  return (
    <div className="mb-4">
      <label className="block text-xs font-medium text-gray-700 mb-1 flex items-center">
        <BsBook className="mr-2" size={14} />
        Subject*
      </label>

      {showCustomInput ? (
        <div className="relative">
          <input
            type="text"
            name="subject"
            value={formData.subject}
            onChange={handleInputChange}
            onBlur={handleInputBlur}
            placeholder="Enter custom subject"
            className="w-full px-3 py-2 pr-2 text-xs text-gray-700 border border-gray-300 rounded-md focus:ring-1 focus:ring-green-400 focus:outline-none transition-all"
            autoFocus
          />
          <button
            type="button"
            onClick={() => {
              setShowCustomInput(false);
              setSearchTerm("");
            }}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1 rounded-full hover:transparent"
          >
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              className="h-4 w-4 text-gray-500 hover:text-gray-700" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      ) : (
        <Listbox value={formData.subject} onChange={handleSelect}>
          <div className="relative">
            <Listbox.Button className="relative w-full cursor-default rounded-md bg-white py-2 pl-3 pr-10 text-left text-xs text-gray-700 border border-gray-300 focus:outline-none focus-visible:ring-1 focus-visible:ring-green-400">
              <input
                type="text"
                value={searchTerm || formData.subject || ""}
                onChange={handleInputChange}
                onFocus={() => setSearchTerm("")}
                placeholder="Search or select subject"
                className="w-full outline-none border-none text-xs text-gray-700 placeholder-gray-400"
              />
              <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
                <BsChevronDown
                  className="h-3 w-3 text-gray-400"
                  aria-hidden="true"
                />
              </span>
            </Listbox.Button>

            <Listbox.Options className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-xs shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
              {filteredSubjects.length > 0 ? (
                filteredSubjects.map((subject, idx) => (
                  <Listbox.Option
                    key={idx}
                    value={subject}
                    className={({ active }) =>
                      `relative cursor-default select-none py-2 pl-3 pr-9 ${
                        active ? 'bg-green-50 text-green-900' : 'text-gray-900'
                      }`
                    }
                  >
                    {({ selected }) => (
                      <>
                        <span
                          className={`block truncate ${
                            selected ? 'font-medium' : 'font-normal'
                          }`}
                        >
                          {subject}
                        </span>
                        {selected && (
                          <span className="absolute inset-y-0 right-0 flex items-center pr-4 text-green-600">
                            ✓
                          </span>
                        )}
                      </>
                    )}
                  </Listbox.Option>
                ))
              ) : (
                <div className="px-3 py-2 text-xs text-gray-500">
                  No subjects found
                </div>
              )}
            </Listbox.Options>
          </div>
        </Listbox>
      )}
    </div>
  );
};

export default SubjectDropdown;