import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';

// Hooks
import { useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { confirmAlert } from "react-confirm-alert";
import { motion, AnimatePresence } from 'framer-motion';
import "react-confirm-alert/src/react-confirm-alert.css";

// components 
import QuestionEditorModal from './modals/QuestionEditorModal';
import Timer from '../../components/Timer'
import ExamResultsDashboard from './ExamResultsComponent'

// icons
import { 
  HiMagnifyingGlassPlus, HiMagnifyingGlassMinus, HiOutlinePencil,
  HiOutlineEye, HiOutlineChartBar, HiOutlinePlusCircle 
} from "react-icons/hi2";
import { 
  FiBarChart2, FiEdit2, FiPlay, FiClock, FiCheckCircle,
  FiXCircle, FiHelpCircle, FiTag, FiAward, FiSave,
  FiArrowLeft, FiStar, FiGrid, FiList, FiSearch,
  FiFilter, FiChevronDown, FiChevronUp, FiMoreVertical
} from "react-icons/fi";
import { 
  BsQuestionCircle, BsCheckCircle, BsXCircle, BsExclamationTriangle,
  BsBook, BsPencil, BsEye, BsBarChart, BsClock
} from "react-icons/bs";

// Helpers
import {
  API,
  USER_ENDPOINTS,
  EXAM_ENDPOINTS,
  getAxiosError,
} from "../../helpers/constants";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";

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

const cardVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { 
    opacity: 1, scale: 1,
    transition: { duration: 0.2 }
  },
  hover: { 
    y: -2,
    transition: { duration: 0.2 }
  }
};

// Question Card Component
const QuestionCard = ({ question, index, isActive, onClick, onDelete, onDuplicate, onPreview }) => {
  const [showActions, setShowActions] = useState(false);
  
  // Get difficulty color - teal and slate only
  const getDifficultyColor = () => {
    if (question.points >= 10) return 'bg-teal-100 text-teal-800 border-teal-300';
    if (question.points >= 5) return 'bg-teal-50 text-teal-700 border-teal-200';
    return 'bg-slate-100 text-slate-700 border-slate-200'; // Changed from text-slate-500 to text-slate-700
  };

  // Get question type icon
  const getQuestionType = () => {
    const optionCount = question.options?.length || 0;
    if (optionCount === 2) return 'TF';
    if (optionCount > 2) return 'MC';
    return 'SA';
  };

  const questionType = getQuestionType();
  const difficultyColor = getDifficultyColor();

  return (
    <motion.div
      variants={cardVariants}
      whileHover="hover"
      onHoverStart={() => setShowActions(true)}
      onHoverEnd={() => setShowActions(false)}
      onClick={onClick}
      className={`relative overflow-hidden rounded-xl p-4 cursor-pointer transition-all ${
        isActive
          ? 'bg-gradient-to-br from-teal-600 to-teal-700 shadow-lg shadow-teal-600/30 ring-2 ring-teal-500 ring-offset-2'
          : 'bg-white hover:bg-slate-50 border border-slate-200 shadow-sm hover:shadow-md hover:border-teal-300 hover:-translate-y-0.5'
      }`}
    >
      {/* Background pattern for active state */}
      {isActive && (
        <div className="absolute inset-0 opacity-20">
          <div className="absolute -right-4 -top-4 w-24 h-24 rounded-full bg-white"></div>
          <div className="absolute -left-4 -bottom-4 w-32 h-32 rounded-full bg-white"></div>
        </div>
      )}

      {/* Floating question number */}
      <div className={`absolute -top-1 -left-1 w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold transition-all ${
        isActive
          ? 'bg-white text-teal-600 shadow-lg scale-110'
          : 'bg-gradient-to-br from-teal-500 to-teal-600 text-white shadow-md'
      }`}>
        {index + 1}
      </div>

      {/* Question Type Badge - Top Right */}
      <div className="absolute top-2 right-2">
        <span className={`px-2 py-0.5 rounded-md text-xxs font-semibold border ${
          isActive
            ? 'bg-white/30 backdrop-blur-sm text-white border-white/50 shadow-sm'
            : 'bg-slate-100 text-slate-600 border-slate-200' // Changed from text-slate-500 to text-slate-600
        }`}>
          {questionType}
        </span>
      </div>

      {/* Question content */}
      <div className="relative z-10 ml-6 mt-2">
        {/* Question text - ENHANCED VISIBILITY WHEN ACTIVE AND NON-ACTIVE */}
        <h3 className={`text-sm font-semibold mb-3 line-clamp-2 min-h-[2.5rem] leading-relaxed ${
          isActive 
            ? 'text-white drop-shadow-md font-bold' 
            : 'text-slate-700 font-medium' // Changed from text-slate-500 to text-slate-700
        }`}>
          {question.question || (
            <span className={isActive ? 'text-white/80 italic' : 'italic text-slate-400'}>
              Click to add question
            </span>
          )}
        </h3>
        
        {/* Metadata row */}
        <div className="flex flex-wrap items-center gap-2 mb-2">
          {/* Points badge */}
          <span className={`px-2 py-0.5 rounded-full text-xxs font-bold border shadow-sm ${
            isActive
              ? 'bg-white/30 backdrop-blur-sm text-white border-white/50'
              : difficultyColor
          }`}>
            <span className="flex items-center gap-1">
              <FiStar className="inline" size={10} />
              {question.points} {question.points === 1 ? 'Point' : 'Points'}
            </span>
          </span>

          {/* Options count */}
          <span className={`px-2 py-0.5 rounded-full text-xxs font-semibold shadow-sm ${
            isActive
              ? 'bg-white/20 backdrop-blur-sm text-white border border-white/30'
              : 'bg-slate-100 text-slate-600 border border-slate-200' // Changed from text-slate-500 to text-slate-600
          }`}>
            {question.options?.filter(opt => opt).length || 0} options
          </span>

          {/* Correct answer indicator */}
          {question.correctAnswer && (
            <span className={`px-2 py-0.5 rounded-full text-xxs font-bold border shadow-sm ${
              isActive
                ? 'bg-teal-400/40 text-white border-white/30'
                : 'bg-teal-50 text-teal-700 border-teal-200'
            }`}>
              <span className="flex items-center gap-1">
                <FiCheckCircle size={10} />
                <span className={isActive ? 'text-white' : 'text-slate-600'}>Answered</span> {/* Changed from text-slate-500 */}
              </span>
            </span>
          )}
        </div>

        {/* Tags - ENHANCED VISIBILITY */}
        {question.tags?.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 mt-2">
            {question.tags.slice(0, 3).map((tag, idx) => (
              <span
                key={idx}
                className={`px-2 py-0.5 rounded-full text-xxs font-semibold flex items-center gap-1 shadow-sm ${
                  isActive
                    ? 'bg-white/20 backdrop-blur-sm text-white border border-white/30'
                    : 'bg-slate-100 text-slate-600 border border-slate-200' // Changed from text-slate-500 to text-slate-600
                }`}
              >
                <FiTag size={8} />
                {tag}
              </span>
            ))}
            {question.tags.length > 3 && (
              <span className={`text-xxs px-2 py-0.5 rounded-full font-semibold ${
                isActive ? 'text-white bg-white/20 border border-white/30' : 'text-slate-500 bg-slate-100'
              }`}>
                +{question.tags.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Options preview - ENHANCED VISIBILITY */}
        {question.options?.filter(opt => opt).length > 0 && (
          <div className="mt-3 space-y-1.5">
            {question.options.slice(0, 2).map((opt, idx) => (
              opt && (
                <div key={idx} className={`text-xxs flex items-center gap-2 font-medium ${
                  isActive ? 'text-white drop-shadow-sm' : 'text-slate-600' // Changed from text-slate-500 to text-slate-600
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                    isActive ? 'bg-white shadow-sm' : 'bg-slate-400'
                  }`} />
                  <span className="truncate max-w-[150px]">{opt}</span>
                </div>
              )
            ))}
            {question.options.filter(opt => opt).length > 2 && (
              <div className={`text-xxs font-semibold ${
                isActive ? 'text-white/90 drop-shadow-sm' : 'text-slate-500' // Keeping this lighter as it's secondary info
              }`}>
                +{question.options.filter(opt => opt).length - 2} more options
              </div>
            )}
          </div>
        )}
      </div>

      {/* Quick action buttons */}
      <AnimatePresence>
        {showActions && !isActive && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute bottom-2 right-2 flex items-center gap-1 bg-white rounded-lg shadow-lg border border-slate-200 p-1 z-20"
            onClick={(e) => e.stopPropagation()}
          >
            {onPreview && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onPreview(question);
                }}
                className="p-1.5 rounded-md text-slate-500 hover:text-teal-600 hover:bg-teal-50 transition-colors"
                title="Preview question"
              >
                <FiEye size={14} />
              </button>
            )}
            {onDuplicate && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDuplicate(question);
                }}
                className="p-1.5 rounded-md text-slate-500 hover:text-teal-600 hover:bg-teal-50 transition-colors"
                title="Duplicate question"
              >
                <FiCopy size={14} />
              </button>
            )}
            {onDelete && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(question);
                }}
                className="p-1.5 rounded-md text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                title="Delete question"
              >
                <FiTrash2 size={14} />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Progress indicator - ENHANCED VISIBILITY */}
      {question.correctAnswer && (
        <div className="absolute bottom-2 left-2">
          <div className={`flex items-center gap-1.5 text-xxs font-semibold ${
            isActive ? 'text-white drop-shadow-sm' : 'text-slate-600' // Changed from text-slate-500 to text-slate-600
          }`}>
            <FiCheckCircle size={12} className={isActive ? 'text-white' : 'text-teal-500'} />
            <span>Answer set</span>
          </div>
        </div>
      )}

      {/* Glow effect for active card */}
      {isActive && (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white/20 via-transparent to-transparent pointer-events-none" />
      )}

      {/* Corner accent */}
      <div className={`absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 rounded-tr-xl ${
        isActive ? 'border-white/40' : 'border-teal-200'
      }`} />
    </motion.div>
  );
};

// Mode Toggle Button
const ModeButton = ({ mode, currentMode, icon: Icon, label, onClick, disabled }) => (
  <motion.button
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    disabled={disabled}
    className={`relative flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium transition-all ${
      currentMode === mode
        ? 'bg-gradient-to-r from-teal-600 to-teal-700 text-white shadow-md shadow-teal-600/20'
        : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-teal-300'
    } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
  >
    <Icon size={14} />
    {label}
  </motion.button>
);

// Stat Badge Component
const StatBadge = ({ icon: Icon, label, value, color = "teal" }) => {
  const colors = {
    teal: 'bg-teal-100 text-teal-700 border-teal-200',
    amber: 'bg-amber-100 text-amber-700 border-amber-200',
    emerald: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    blue: 'bg-blue-100 text-blue-700 border-blue-200'
  };

  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border ${colors[color]}`}>
      <Icon size={14} />
      <span className="text-xs font-medium">{label}:</span>
      <span className="text-xs font-bold">{value}</span>
    </div>
  );
};

const ExamBuilder = () => {
  // Hooks 
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const currentUser = useSelector((state) => state.user.value);

  // Exam metadata
  const [examDetails, setExamDetails] = useState({
    title: 'Untitled Exam',
    description: '',
    duration: 1,
    passingScore: 70,
  });

  // Questions state
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(null);

  // Exam taking state
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [mode, setMode] = useState("create");
  const [timer, setTimer] = useState(0);
  const [timeUp, setTimeUp] = useState(false);
  const [testStatus, setTestStatus] = useState('');
  const [font, setFont] = useState(false);

  // UI state
  const [activeTab, setActiveTab] = useState('questions');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTag, setFilterTag] = useState('all');
  const [viewMode, setViewMode] = useState('grid');

  // Timer logic
  useEffect(() => {
    if (mode === 'take' && !submitted && !timeUp && examDetails.duration > 0) {
      const examDurationMs = examDetails.duration * 60 * 1000;
      const startTime = Date.now();
      const endTime = startTime + examDurationMs;

      const interval = setInterval(() => {
        const remaining = Math.max(0, endTime - Date.now());
        setTimer(remaining);

        if (remaining <= 0) {
          clearInterval(interval);
          setTimeUp(true);
          handleSubmitExam();
        }
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [mode, submitted, examDetails.duration]);

  // Question management
  const addQuestion = () => {
    const newQuestion = {
      _id: `temp-${Date.now()}`,
      question: '',
      options: ['', '', '', ''],
      correctAnswer: '',
      tags: [],
      points: 1,
      explanation: ''
    };
    setQuestions(prev => [...prev, newQuestion]);
    setCurrentQuestion(newQuestion._id);
  };

  const fetchTest = () => {
    if (currentUser) {
      dispatch(showLoading());
      API.get(`${EXAM_ENDPOINTS.get}${id}`)
        .then((response) => {
          setTestStatus(response.status);
          setQuestions(response.questions || []);
          setExamDetails({
            title: response.title || 'Untitled Exam',
            description: response.description || '',
            duration: response.duration || 1,
            passingScore: response.passingScore || 70,
          });
        })
        .catch((error) => {
          enqueueSnackbar(getAxiosError(error), { variant: "error" });
        })
        .finally(() => {
          dispatch(hideLoading());
        });
    }
  };

  const updateQuestion = (id, updates) => {
    setQuestions(questions.map(q => 
      q._id === id ? { ...q, ...updates } : q
    ));
  };

  const deleteQuestion = (id) => {
    setQuestions(questions?.filter(q => q._id !== id));
    if (currentQuestion === id) {
      setCurrentQuestion(questions?.length > 1 ? questions[0]._id : null);
    }
  };

  const addOption = (questionId) => {
    updateQuestion(questionId, {
      options: [...questions?.find(q => q._id === questionId).options, '']
    });
  };

  const removeOption = (questionId, optionIndex) => {
    const question = questions?.find(q => q.id === questionId);
    const newOptions = question?.options?.filter((_, i) => i !== optionIndex);
    updateQuestion(questionId, {
      options: newOptions,
      correctAnswer: question.correctAnswer === question.options[optionIndex] ? '' : question.correctAnswer
    });
  };

  // Exam taking
  const handleAnswerSelect = (questionId, option) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: option
    }));
  };

  const calculateScore = () => {
    const totalPoints = questions?.reduce((sum, q) => sum + q.points, 0);
    const earnedPoints = questions?.reduce((sum, q) => {
      return sum + (selectedAnswers[q._id] === q.correctAnswer ? q.points : 0);
    }, 0);
    return {
      earned: earnedPoints,
      total: totalPoints,
      percentage: Math.round((earnedPoints / totalPoints) * 100)
    };
  };

  const handleSubmitExam = () => {
    setSubmitted(true);
    setMode('review');
  };

  const resetExam = () => {
    setSelectedAnswers({});
    setSubmitted(false);
    setTimeUp(false);
    setMode('take');
  };

  // Filtering and searching
  const filteredQuestions = questions.filter(q => {
    const matchesSearch = q.question?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.tags?.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesTag = filterTag === 'all' || q.tags?.includes(filterTag);
    return matchesSearch && matchesTag;
  });

  // Get unique tags for filter
  const allTags = [...new Set(questions.flatMap(q => q.tags || []))];

  // Initialize with sample data
  useEffect(() => {
    if (id && currentUser) {
      fetchTest();
    }
  }, [id, currentUser]);

  const score = calculateScore();
  const answeredCount = Object.keys(selectedAnswers).length;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        .font-sans { font-family: 'Inter', system-ui, sans-serif; }
        .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
        .text-xs { font-size: 0.75rem; line-height: 1rem; }
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>

      <motion.div 
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="min-h-screen bg-gradient-to-br from-slate-50 to-teal-50/30 p-6 font-sans"
      >
        <div className="max-w-7xl mx-auto space-y-5">
          {/* Header */}
          <motion.div variants={itemVariants} className="bg-white/70 backdrop-blur-xl rounded-xl border border-slate-200 shadow-sm p-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => navigate('/learners/test')}
                  className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  <FiArrowLeft size={18} className="text-slate-600" />
                </button>
                <div>
                  <h1 className="text-lg font-bold text-slate-800">{examDetails.title}</h1>
                  <p className="text-xs text-slate-500 mt-1">{examDetails.description || 'No description'}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                {mode === 'take' ? (
                  <div className="flex items-center gap-4">
                    <Timer timer={timer} timeUp={timeUp} />
                    <button
                      onClick={() => setFont(!font)}
                      className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
                    >
                      {font ? 
                        <HiMagnifyingGlassMinus className="text-slate-600" size={18} /> : 
                        <HiMagnifyingGlassPlus className="text-slate-600" size={18} />
                      }
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    {/* Stats Badges */}
                    <StatBadge icon={BsQuestionCircle} label="Questions" value={questions.length} color="teal" />
                    <StatBadge icon={BsClock} label="Duration" value={`${examDetails.duration}m`} color="amber" />
                    <StatBadge icon={FiAward} label="Pass Score" value={`${examDetails.passingScore}%`} color="emerald" />
                  </div>
                )}
              </div>
            </div>
          </motion.div>

          {/* Mode Navigation */}
          <motion.div variants={itemVariants} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ModeButton
                mode="create"
                currentMode={mode}
                icon={FiEdit2}
                label="Edit Exam"
                onClick={() => setMode("create")}
              />
              <ModeButton
                mode="take"
                currentMode={mode}
                icon={FiPlay}
                label="Preview Exam"
                onClick={() => {
                  setMode("take");
                  setSubmitted(false);
                  setSelectedAnswers({});
                  setTimeUp(false);
                }}
                disabled={questions.length === 0}
              />
              <ModeButton
                mode="results"
                currentMode={mode}
                icon={FiBarChart2}
                label="View Results"
                onClick={() => setMode('results')}
                disabled={questions.length === 0 || testStatus !== 'completed'}
              />
            </div>

            {/* View Toggle (only in create mode) */}
            {mode === 'create' && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-teal-600 text-white' : 'bg-white border border-slate-200 text-slate-400 hover:text-slate-600'}`}
                >
                  <FiGrid size={16} />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-teal-600 text-white' : 'bg-white border border-slate-200 text-slate-400 hover:text-slate-600'}`}
                >
                  <FiList size={16} />
                </button>
              </div>
            )}
          </motion.div>

          {/* Main Content */}
          <AnimatePresence mode="wait">
            {mode === 'create' && (
              <motion.div
                key="create"
                variants={itemVariants}
                initial="hidden"
                animate="visible"
                exit="hidden"
                className="bg-white/70 backdrop-blur-xl rounded-xl border border-slate-200 shadow-sm overflow-hidden"
              >
                {/* Search and Filter Bar */}
                <div className="p-4 border-b border-slate-200 bg-gradient-to-r from-slate-50 to-white">
                  <div className="flex flex-col md:flex-row gap-3">
                    <div className="relative flex-1">
                      <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                      <input
                        type="text"
                        placeholder="Search questions..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 text-xs text-gray-500 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                      />
                    </div>
                    
                    {allTags.length > 0 && (
                      <select
                        value={filterTag}
                        onChange={(e) => setFilterTag(e.target.value)}
                        className="px-3 py-2 text-xs text-gray-500 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                      >
                        <option value="all">All Tags</option>
                        {allTags.map(tag => (
                          <option key={tag} value={tag}>{tag}</option>
                        ))}
                      </select>
                    )}

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={addQuestion}
                      className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-teal-600 to-teal-700 text-white rounded-lg hover:from-teal-700 hover:to-teal-800 transition-all text-xs font-medium shadow-md shadow-teal-600/20"
                    >
                      <HiOutlinePlusCircle size={16} />
                      Add Question
                    </motion.button>
                  </div>
                </div>

                {/* Questions Grid/List */}
                <div className="p-4">
                  {filteredQuestions.length > 0 ? (
                    viewMode === 'grid' ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {filteredQuestions.map((q, index) => (
                          <QuestionCard
                            key={q._id}
                            question={q}
                            index={index}
                            isActive={currentQuestion === q._id}
                            onClick={() => setCurrentQuestion(q._id)}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {filteredQuestions.map((q, index) => (
                          <div
                            key={q._id}
                            onClick={() => setCurrentQuestion(q._id)}
                            className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-all ${
                              currentQuestion === q._id
                                ? 'bg-gradient-to-r from-teal-600 to-teal-700 text-white'
                                : 'bg-white border border-slate-200 hover:bg-slate-50 hover:border-teal-300'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold ${
                                currentQuestion === q._id
                                  ? 'bg-white text-teal-600'
                                  : 'bg-teal-100 text-teal-600'
                              }`}>
                                {index + 1}
                              </span>
                              <span className="text-xs line-clamp-1">{q.question || 'Untitled Question'}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className={`text-xxs px-2 py-1 rounded-full ${
                                currentQuestion === q._id
                                  ? 'bg-white/20 text-white'
                                  : 'bg-slate-100 text-slate-600'
                              }`}>
                                {q.points} pts
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )
                  ) : (
                    <div className="flex flex-col items-center justify-center py-12">
                      <div className="w-16 h-16 bg-teal-100 rounded-2xl flex items-center justify-center mb-4">
                        <BsQuestionCircle className="w-8 h-8 text-teal-600" />
                      </div>
                      <h3 className="text-sm font-semibold text-slate-800 mb-2">No questions yet</h3>
                      <p className="text-xs text-slate-500 mb-4 text-center max-w-sm">
                        Get started by adding your first question to this exam.
                      </p>
                      <button
                        onClick={addQuestion}
                        className="px-4 py-2 bg-gradient-to-r from-teal-600 to-teal-700 text-white rounded-lg hover:from-teal-700 hover:to-teal-800 transition-all text-xs font-medium shadow-md shadow-teal-600/20 flex items-center gap-2"
                      >
                        <HiOutlinePlusCircle size={16} />
                        Add First Question
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {mode === 'take' && (
              <motion.div
                key="take"
                variants={itemVariants}
                initial="hidden"
                animate="visible"
                exit="hidden"
                className="bg-white/70 backdrop-blur-xl rounded-xl border border-slate-200 shadow-sm p-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-1 h-6 bg-teal-600 rounded-full"></div>
                      <h2 className="text-sm font-semibold text-slate-800">Answer all questions</h2>
                    </div>
                    <span className="text-xs text-slate-500">
                      {answeredCount} of {questions.length} answered
                    </span>
                  </div>

                  <div className={`space-y-${font ? '6' : '4'}`}>
                    {questions.map((q, index) => (
                      <div key={q._id} className="border-b border-slate-200 pb-4 last:border-0 last:pb-0">
                        <div className="flex justify-between items-start mb-3">
                          <h3 className={`${font ? 'text-base' : 'text-sm'} font-medium text-slate-800`}>
                            <span className="inline-flex items-center justify-center w-5 h-5 rounded-lg bg-teal-100 text-teal-600 text-xs font-bold mr-2">
                              {index + 1}
                            </span>
                            {q.question}
                          </h3>
                          <span className="text-xxs text-slate-400 bg-slate-100 px-2 py-1 rounded-full">
                            {q.points} {q.points === 1 ? 'point' : 'points'}
                          </span>
                        </div>
                        
                        <div className={`space-y-${font ? '2' : '1.5'} ml-7`}>
                          {q.options.map((option, optIndex) => (
                            <div
                              key={optIndex}
                              onClick={() => handleAnswerSelect(q._id, option)}
                              className={`p-3 rounded-lg cursor-pointer transition-all ${
                                selectedAnswers[q._id] === option
                                  ? 'bg-teal-50 border border-teal-200'
                                  : 'bg-slate-50 border border-transparent hover:bg-slate-100'
                              }`}
                            >
                              <div className="flex items-center">
                                <div className={`w-4 h-4 rounded-full border mr-3 flex items-center justify-center ${
                                  selectedAnswers[q._id] === option
                                    ? 'border-teal-600 bg-teal-600'
                                    : 'border-slate-300'
                                }`}>
                                  {selectedAnswers[q._id] === option && (
                                    <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                                  )}
                                </div>
                                <span className={`${font ? 'text-sm' : 'text-xs'} text-slate-600`}>
                                  {option}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleSubmitExam}
                    disabled={answeredCount !== questions.length || timeUp}
                    className={`w-full mt-6 py-3 rounded-lg text-sm font-medium transition-all ${
                      answeredCount === questions.length && !timeUp
                        ? 'bg-gradient-to-r from-teal-600 to-teal-700 text-white hover:from-teal-700 hover:to-teal-800 shadow-md shadow-teal-600/20'
                        : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {timeUp ? 'Time Expired' : 'Submit Exam'}
                  </motion.button>
                </div>
              </motion.div>
            )}

            {mode === 'review' && (
              <motion.div
                key="review"
                variants={itemVariants}
                initial="hidden"
                animate="visible"
                exit="hidden"
                className="bg-white/70 backdrop-blur-xl rounded-xl border border-slate-200 shadow-sm p-6"
              >
                {/* Score Summary */}
                <div className="text-center mb-8">
                  <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-teal-500 to-teal-600 mb-4">
                    <span className="text-2xl font-bold text-white">{score.percentage}%</span>
                  </div>
                  <h2 className="text-lg font-semibold text-slate-800 mb-2">Exam Results</h2>
                  <p className="text-sm text-slate-500 mb-4">
                    You scored {score.earned} out of {score.total} points
                  </p>
                  <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg ${
                    score.percentage >= examDetails.passingScore
                      ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                      : 'bg-red-100 text-red-700 border border-red-200'
                  }`}>
                    {score.percentage >= examDetails.passingScore ? (
                      <>
                        <BsCheckCircle size={16} />
                        <span className="text-xs font-medium">Congratulations! You passed!</span>
                      </>
                    ) : (
                      <>
                        <BsXCircle size={16} />
                        <span className="text-xs font-medium">You need {examDetails.passingScore}% to pass</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Question Review */}
                <div className={`space-y-${font ? '6' : '4'}`}>
                  {questions.map((q, index) => {
                    const isCorrect = selectedAnswers[q._id] === q.correctAnswer;
                    return (
                      <div
                        key={q._id}
                        className={`rounded-lg p-4 ${
                          isCorrect
                            ? 'bg-emerald-50 border border-emerald-200'
                            : 'bg-red-50 border border-red-200'
                        }`}
                      >
                        <div className="flex justify-between items-start mb-3">
                          <h3 className={`${font ? 'text-base' : 'text-sm'} font-medium text-slate-800`}>
                            <span className="inline-flex items-center justify-center w-5 h-5 rounded-lg bg-slate-200 text-slate-600 text-xs font-bold mr-2">
                              {index + 1}
                            </span>
                            {q.question}
                          </h3>
                          <span className={`px-2 py-1 rounded-full text-xxs font-medium ${
                            isCorrect
                              ? 'bg-emerald-200 text-emerald-800'
                              : 'bg-red-200 text-red-800'
                          }`}>
                            {isCorrect ? 'Correct' : 'Incorrect'}
                          </span>
                        </div>

                        <div className={`space-y-${font ? '2' : '1.5'} ml-7`}>
                          {q.options.map((option, optIndex) => {
                            let bgColor = 'bg-white';
                            let borderColor = 'border-slate-200';
                            
                            if (option === q.correctAnswer) {
                              bgColor = 'bg-emerald-100';
                              borderColor = 'border-emerald-300';
                            } else if (option === selectedAnswers[q._id] && !isCorrect) {
                              bgColor = 'bg-red-100';
                              borderColor = 'border-red-300';
                            }

                            return (
                              <div
                                key={optIndex}
                                className={`p-3 rounded-lg border ${bgColor} ${borderColor}`}
                              >
                                <div className="flex items-center">
                                  <div className={`w-4 h-4 rounded-full border mr-3 flex items-center justify-center ${
                                    option === q.correctAnswer
                                      ? 'border-emerald-600 bg-emerald-600'
                                      : option === selectedAnswers[q._id] && !isCorrect
                                        ? 'border-red-600 bg-red-600'
                                        : 'border-slate-300'
                                  }`}>
                                    {(option === q.correctAnswer || (option === selectedAnswers[q._id] && !isCorrect)) && (
                                      <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                                    )}
                                  </div>
                                  <span className={`${font ? 'text-sm' : 'text-xs'} text-slate-600`}>
                                    {option}
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {!isCorrect && q.explanation && (
                          <div className="mt-3 p-3 bg-white rounded-lg border border-slate-200">
                            <p className="text-xxs font-medium text-teal-600 mb-1">Explanation:</p>
                            <p className="text-xs text-slate-600">{q.explanation}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Actions */}
                <div className="flex justify-center gap-4 mt-8">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={resetExam}
                    className="px-6 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 hover:border-teal-300 transition-all text-xs font-medium"
                  >
                    Try Again
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setMode('create')}
                    className="px-6 py-2 bg-gradient-to-r from-teal-600 to-teal-700 text-white rounded-lg hover:from-teal-700 hover:to-teal-800 transition-all text-xs font-medium shadow-md shadow-teal-600/20"
                  >
                    Edit Exam
                  </motion.button>
                </div>
              </motion.div>
            )}

            {mode === 'results' && (
              <motion.div
                key="results"
                variants={itemVariants}
                initial="hidden"
                animate="visible"
                exit="hidden"
              >
                <ExamResultsDashboard examDetails={examDetails} questions={questions} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Question Editor Modal */}
        <QuestionEditorModal
          isOpen={!!currentQuestion}
          handleClose={() => {
            setCurrentQuestion(null);
            if (currentQuestion?.startsWith('temp-')) {
              setQuestions(questions.filter(q => q._id !== currentQuestion));
            }
          }}
          currentQuestion={currentQuestion ? 
            questions.find(q => q._id === currentQuestion) : 
            null
          }
          questions={questions}
          updateQuestion={updateQuestion}
          deleteQuestion={deleteQuestion}
          addOption={addOption}
          removeOption={removeOption}
          currentExamId={id}
          fetchTest={fetchTest}
        />
      </motion.div>
    </>
  );
};

export default ExamBuilder;