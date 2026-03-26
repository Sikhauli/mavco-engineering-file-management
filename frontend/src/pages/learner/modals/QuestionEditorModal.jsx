// Hooks
import { useState, useEffect, Fragment } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { confirmAlert } from "react-confirm-alert";
import { motion, AnimatePresence } from 'framer-motion';
import { Dialog, Transition, RadioGroup } from '@headlessui/react';
import "react-confirm-alert/src/react-confirm-alert.css";

// Icons
import { 
  FiX, FiCheckCircle, FiHelpCircle, FiTag, FiAward,
  FiAlertCircle, FiEdit2, FiSave, FiTrash2, FiPlus,
  FiChevronDown, FiChevronUp, FiCopy, FiEye, FiEyeOff
} from 'react-icons/fi';
import { 
  BsQuestionCircle, BsCardText, BsCheckCircle, BsCircle,
  BsPlusCircle, BsTrash, BsExclamationTriangle 
} from 'react-icons/bs';
import { AiOutlineDelete } from "react-icons/ai";
import { TbMathAvg } from "react-icons/tb";

// Helpers
import {
  API,
  EXAM_ENDPOINTS,
  LEARNER_ENDPOINTS,
  getAxiosError,
} from "../../../helpers/constants";
import { hideLoading, showLoading } from "../../../redux/slices/loadingSlice";

// Animation variants
const overlayVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.2 } }
};

const modalVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: { 
    opacity: 1, y: 0, scale: 1,
    transition: { duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }
  },
  exit: { 
    opacity: 0, y: 20, scale: 0.95,
    transition: { duration: 0.2 }
  }
};

// Option Card Component
const OptionCard = ({ option, index, isCorrect, onSelect, onChange, onRemove, disabled }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 10 }}
      className={`relative group p-3 rounded-lg border-2 transition-all ${
        isCorrect 
          ? 'border-teal-500 bg-teal-50' 
          : 'border-slate-200 hover:border-teal-300 hover:bg-slate-50'
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Radio Button */}
        <div className="pt-1">
          <button
            type="button"
            onClick={() => !disabled && onSelect(option)}
            className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all ${
              isCorrect
                ? 'border-teal-600 bg-teal-600'
                : 'border-slate-300 hover:border-teal-400'
            }`}
          >
            {isCorrect && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
          </button>
        </div>

        {/* Option Input */}
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xxs font-medium text-slate-500 uppercase tracking-wider">
              Option {index + 1}
            </span>
            {isCorrect && (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded-full bg-teal-100 text-teal-700 text-xxs">
                <FiCheckCircle className="mr-1" size={10} />
                Correct
              </span>
            )}
          </div>
          <input
            type="text"
            value={option}
            onChange={(e) => onChange(index, e.target.value)}
            placeholder={`Enter option ${index + 1}`}
            className="w-full px-3 py-2 text-xs text-gray-500 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 placeholder:text-slate-400 transition-all"
            disabled={disabled}
          />
        </div>

        {/* Remove Button */}
        <button
          type="button"
          onClick={() => onRemove(index)}
          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
          title="Remove option"
        >
          <FiTrash2 size={14} />
        </button>
      </div>
    </motion.div>
  );
};

// Form Field Component
const FormField = ({ icon: Icon, label, name, type = 'text', value, onChange, required, placeholder, min, step, options }) => {
  return (
    <div>
      <label className="block text-xxs font-medium text-slate-600 uppercase tracking-wider mb-1.5 flex items-center">
        <Icon className="mr-1.5 text-teal-600" size={12} />
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      
      {type === 'textarea' ? (
        <textarea
          name={name}
          value={value}
          onChange={onChange}
          rows="3"
          placeholder={placeholder}
          className="w-full px-3 py-2 text-xs text-gray-500 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 placeholder:text-slate-400 transition-all resize-none"
        />
      ) : type === 'select' ? (
        <select
          name={name}
          value={value}
          onChange={onChange}
          className="w-full px-3 py-2 text-xs text-gray-500 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 appearance-none"
        >
          <option value="">Select correct answer</option>
          {options}
        </select>
      ) : (
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          min={min}
          step={step}
          placeholder={placeholder}
          required={required}
          className="w-full px-3 py-2 text-xs text-gray-500 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 placeholder:text-slate-400 transition-all"
        />
      )}
    </div>
  );
};

export default function QuestionEditorModal({ 
  isOpen, 
  handleClose,
  currentQuestion,
  currentExamId,
  questions,
  fetchTest,
  updateQuestion,
  addOption,
  removeOption
}) {
  // Hooks
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const currentUser = useSelector((state) => state.user.value);

  const [isDeleting, setIsDeleting] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [localQuestion, setLocalQuestion] = useState({
    _id: '',
    id: '',
    question: '',
    options: ['', '', '', ''],
    correctAnswer: '',
    tags: [],
    points: 1,
    explanation: ''
  });

  // Initialize local state when currentQuestion changes
  useEffect(() => {
    if (currentQuestion) {
      setLocalQuestion({
        question: currentQuestion.question || '',
        options: currentQuestion.options || ['', '', '', ''],
        correctAnswer: currentQuestion.correctAnswer || '',
        tags: currentQuestion.tags || [],
        points: currentQuestion.points || 1,
        explanation: currentQuestion.explanation || ''
      });
    }
  }, [currentQuestion]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setLocalQuestion(prev => ({ ...prev, [name]: value }));
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...localQuestion.options];
    newOptions[index] = value;
    setLocalQuestion({
      ...localQuestion,
      options: newOptions,
      // Clear correct answer if it was the modified option
      correctAnswer: localQuestion.correctAnswer === localQuestion.options[index] ? '' : localQuestion.correctAnswer
    });
  };

  const handleAddOption = () => {
    setLocalQuestion({
      ...localQuestion,
      options: [...localQuestion.options, '']
    });
  };

  const handleRemoveOption = (index) => {
    if (localQuestion.options.length <= 2) {
      enqueueSnackbar('Questions must have at least 2 options', { variant: 'warning' });
      return;
    }
    
    const newOptions = localQuestion.options.filter((_, i) => i !== index);
    const removedOption = localQuestion.options[index];
    
    setLocalQuestion({
      ...localQuestion,
      options: newOptions,
      // Clear correct answer if it was the removed option
      correctAnswer: localQuestion.correctAnswer === removedOption ? '' : localQuestion.correctAnswer
    });
  };

  const handleTagsChange = (e) => {
    const tagsString = e.target.value;
    const tagsArray = tagsString.split(',').map(tag => tag.trim()).filter(tag => tag);
    setLocalQuestion({ ...localQuestion, tags: tagsArray });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!localQuestion.question.trim()) {
      enqueueSnackbar('Please enter the question text', { variant: 'error' });
      return;
    }

    const validOptions = localQuestion.options.filter(opt => opt.trim());
    if (validOptions.length < 2) {
      enqueueSnackbar('Please provide at least 2 valid options', { variant: 'error' });
      return;
    }

    if (!localQuestion.correctAnswer) {
      enqueueSnackbar('Please select the correct answer', { variant: 'error' });
      return;
    }

    dispatch(showLoading());
    try {
      if (currentQuestion._id.includes('temp-')) {
        // New question - create via API
        const response = await API.post(EXAM_ENDPOINTS.addQuestions, {
          ...localQuestion,
          examId: currentExamId
        });
        enqueueSnackbar('✨ Question created successfully', { variant: "success" });
      } else {
        // Existing question - update via API
        await API.patch(
          `${EXAM_ENDPOINTS.updateQuestion}/${currentQuestion._id}/${currentExamId}`,
          localQuestion
        );        
        enqueueSnackbar('✨ Question updated successfully', { variant: "success" });
      }
      fetchTest();
      handleClose();
    } catch (error) {
      enqueueSnackbar(getAxiosError(error), { variant: "error" });
    } finally {
      dispatch(hideLoading());
    }
  };

  const deleteQuestion = (id) => {
    confirmAlert({
      customUI: ({ onClose }) => (
        <div className="bg-white rounded-2xl p-6 max-w-md mx-auto shadow-2xl border border-slate-200">
          <div className="w-14 h-14 mx-auto bg-red-100 rounded-xl flex items-center justify-center mb-4">
            <BsExclamationTriangle className="w-7 h-7 text-red-600" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 text-center mb-2">Delete Question</h3>
          <p className="text-sm text-slate-500 text-center mb-6">
            Are you sure you want to delete this question? This action cannot be undone.
          </p>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2.5 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition-colors text-sm font-medium"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                setIsDeleting(true);
                dispatch(showLoading());
                API.delete(
                  `${EXAM_ENDPOINTS.deleteQuestion}/${currentQuestion._id}/${currentExamId}`
                )
                  .then(() => {
                    enqueueSnackbar("Question deleted successfully!", { variant: "success" });
                    fetchTest();
                    handleClose();
                  })
                  .catch((error) => {
                    enqueueSnackbar(getAxiosError(error), { variant: "error" });
                  })
                  .finally(() => {
                    setIsDeleting(false);
                    dispatch(hideLoading());
                  });
                onClose();
              }}
              className="flex-1 px-4 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 text-white rounded-xl hover:from-red-700 hover:to-rose-700 transition-colors text-sm font-medium shadow-md shadow-red-600/20"
            >
              Delete
            </button>
          </div>
        </div>
      )
    });
  };

  const questionNumber = questions?.findIndex(q => q.id === localQuestion.id || q._id === localQuestion._id) + 1 || 1;

  if (!isOpen || !currentQuestion) return null;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        .font-sans { font-family: 'Inter', system-ui, sans-serif; }
        .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
        .text-xs { font-size: 0.75rem; line-height: 1rem; }
      `}</style>

      <Transition appear show={isOpen} as={Fragment}>
        <Dialog as="div" className="relative z-50 font-sans" onClose={handleClose}>
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" />
          </Transition.Child>

          <div className="fixed inset-0 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
              >
                <Dialog.Panel className="w-full max-w-3xl transform overflow-hidden rounded-2xl bg-white shadow-2xl transition-all">
                  {/* Header */}
                  <div className="relative bg-gradient-to-r from-teal-600 to-teal-700 px-6 py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center">
                          <BsQuestionCircle className="w-4 h-4 text-white" />
                        </div>
                        <div>
                          <Dialog.Title className="text-sm font-semibold text-white">
                            Question #{questionNumber}
                          </Dialog.Title>
                          <p className="text-xxs text-teal-100 mt-0.5">
                            {currentQuestion._id.includes('temp-') ? 'Create new question' : 'Edit question details'}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={handleClose}
                        className="p-1.5 rounded-lg hover:bg-white/10 transition-colors text-white/80 hover:text-white"
                      >
                        <FiX size={18} />
                      </button>
                    </div>

                    {/* Question Counter Badge */}
                    <div className="absolute top-4 right-16 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full">
                      <span className="text-xxs font-medium text-white">
                        {localQuestion.points} {localQuestion.points === 1 ? 'point' : 'points'}
                      </span>
                    </div>
                  </div>

                  {/* Body */}
                  <form onSubmit={handleSubmit} className="p-6 max-h-[calc(100vh-200px)] overflow-y-auto">
                    <div className="space-y-5">
                      {/* Question Text */}
                      <FormField
                        icon={BsCardText}
                        label="Question Text"
                        name="question"
                        type="textarea"
                        value={localQuestion.question}
                        onChange={handleInputChange}
                        required
                        placeholder="Enter your question here..."
                      />

                      {/* Options Section */}
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <label className="text-xxs font-medium text-slate-600 uppercase tracking-wider flex items-center">
                            <FiCheckCircle className="mr-1.5 text-teal-600" size={12} />
                            Answer Options
                          </label>
                          <span className="text-xxs text-slate-400">
                            Select the correct answer using the radio button
                          </span>
                        </div>

                        <div className="space-y-2">
                          <AnimatePresence>
                            {localQuestion.options.map((option, index) => (
                              <OptionCard
                                key={index}
                                option={option}
                                index={index}
                                isCorrect={localQuestion.correctAnswer === option}
                                onSelect={(value) => setLocalQuestion({ ...localQuestion, correctAnswer: value })}
                                onChange={handleOptionChange}
                                onRemove={handleRemoveOption}
                                disabled={localQuestion.options.length <= 2}
                              />
                            ))}
                          </AnimatePresence>

                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            type="button"
                            onClick={handleAddOption}
                            className="mt-2 px-3 py-2 text-xxs font-medium text-teal-600 bg-teal-50 border border-teal-200 rounded-lg hover:bg-teal-100 hover:border-teal-300 transition-all flex items-center gap-1.5"
                          >
                            <FiPlus size={12} />
                            Add Another Option
                          </motion.button>
                        </div>
                      </div>

                      {/* Meta Fields Grid */}
                      <div className="grid grid-cols-3 gap-3">
                        <FormField
                          icon={TbMathAvg}
                          label="Points"
                          name="points"
                          type="number"
                          min="1"
                          value={localQuestion.points}
                          onChange={handleInputChange}
                          placeholder="Points"
                        />

                        <FormField
                          icon={FiTag}
                          label="Tags"
                          name="tags"
                          type="text"
                          value={localQuestion.tags.join(', ')}
                          onChange={handleTagsChange}
                          placeholder="e.g., math, algebra"
                        />

                        <FormField
                          icon={FiCheckCircle}
                          label="Correct Answer"
                          name="correctAnswer"
                          type="select"
                          value={localQuestion.correctAnswer}
                          onChange={handleInputChange}
                          options={localQuestion.options
                            .filter(opt => opt.trim())
                            .map((option, idx) => (
                              <option key={idx} value={option}>
                                Option {idx + 1}: {option.substring(0, 30)}{option.length > 30 ? '...' : ''}
                              </option>
                            ))}
                        />
                      </div>

                      {/* Explanation Section */}
                      <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                        <div className="flex items-center justify-between mb-2">
                          <label className="text-xxs font-medium text-slate-600 uppercase tracking-wider flex items-center">
                            <FiHelpCircle className="mr-1.5 text-teal-600" size={12} />
                            Explanation (Optional)
                          </label>
                          <button
                            type="button"
                            onClick={() => setShowExplanation(!showExplanation)}
                            className="text-xxs text-teal-600 hover:text-teal-700 flex items-center gap-1"
                          >
                            {showExplanation ? <FiEyeOff size={12} /> : <FiEye size={12} />}
                            {showExplanation ? 'Hide' : 'Show'}
                          </button>
                        </div>
                        
                        <AnimatePresence>
                          {showExplanation && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                            >
                              <textarea
                                value={localQuestion.explanation}
                                onChange={(e) => setLocalQuestion({ ...localQuestion, explanation: e.target.value })}
                                className="w-full px-3 py-2 text-xs text-gray-500 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 placeholder:text-slate-400 transition-all resize-none"
                                placeholder="Explain why this is the correct answer (shown to learners after answering)"
                                rows="3"
                              />
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>

                      {/* Validation Summary */}
                      {(!localQuestion.correctAnswer || localQuestion.options.filter(opt => opt).length < 2) && (
                        <div className="bg-amber-50 rounded-lg p-3 border border-amber-200 flex items-start gap-2">
                          <FiAlertCircle className="text-amber-600 flex-shrink-0 mt-0.5" size={14} />
                          <div>
                            <p className="text-xxs font-medium text-amber-700">Missing Information</p>
                            <ul className="text-xxs text-amber-600 mt-1 list-disc list-inside">
                              {!localQuestion.correctAnswer && <li>Please select the correct answer</li>}
                              {localQuestion.options.filter(opt => opt).length < 2 && <li>Please provide at least 2 valid options</li>}
                            </ul>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex justify-between items-center mt-6 pt-4 border-t border-slate-200">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        type="button"
                        onClick={() => deleteQuestion(currentQuestion._id)}
                        disabled={currentQuestion._id.includes('temp-') || isDeleting}
                        className="px-4 py-2 text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 hover:border-red-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
                      >
                        <FiTrash2 size={12} />
                        {isDeleting ? 'Deleting...' : 'Delete Question'}
                      </motion.button>
                      
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={handleClose}
                          className="px-4 py-2 text-xs font-medium text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
                        >
                          Cancel
                        </button>
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          type="submit"
                          className="px-4 py-2 bg-gradient-to-r from-teal-600 to-teal-700 text-white rounded-lg hover:from-teal-700 hover:to-teal-800 transition-all text-xs font-medium shadow-md shadow-teal-600/20 flex items-center gap-1.5"
                        >
                          <FiSave size={12} />
                          {currentQuestion._id.includes('temp-') ? 'Create Question' : 'Update Question'}
                        </motion.button>
                      </div>
                    </div>
                  </form>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>
    </>
  );
}