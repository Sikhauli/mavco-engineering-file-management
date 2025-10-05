import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';

// Hooks
import { useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";

// components 
import QuestionEditorModal from './modals/QuestionEditorModal';
import Timer from '../../components/Timer'
import ExamResultsDashboard from './ExamResultsComponent'

// icons
import { HiMagnifyingGlassPlus } from "react-icons/hi2";
import { HiMagnifyingGlassMinus } from "react-icons/hi2";
import { FiBarChart2 } from "react-icons/fi"

// Helpers
import {
  API,
  USER_ENDPOINTS,
  EXAM_ENDPOINTS,
  getAxiosError,
} from "../../helpers/constants";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";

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
    duration: 1, // minutes
    passingScore: 70, // percentage
  });

  // Questions state
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(null);

  // Exam taking state
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [mode, setMode] = useState("create"); // 'create', 'take', 'review'
  const [timer, setTimer] = useState(0);
  const [timeUp, setTimeUp] = useState(false);
  const [testStatus, setTestStatus] = useState('')
  const [font, setFont] = useState(false);

  // UI state
  const [activeTab, setActiveTab] = useState('questions');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTag, setFilterTag] = useState('all');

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
          setTestStatus(response.data.status)
          setQuestions(response.data.questions)
        })
      .catch((error) => {
          enqueueSnackbar(getAxiosError(error), { variant: "error" });
        })
        .finally(() => {
          dispatch(hideLoading());
        }
      );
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
    const matchesSearch = q.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesTag = filterTag === 'all' || q.tags.includes(filterTag);
    return matchesSearch && matchesTag;
  });


  // Initialize with sample data
  useEffect(() => {
    if (id && currentUser) {
      fetchTest();
    }
  }, [id, currentUser]);

  return (
    <div className="max-w-6xl mx-auto p-6 h-screen">
      {/* Header */}
      <div className="flex justify-between items-center bg-white rounded-xl p-6 mb-4">
        <div className='flex gap-2'>
          {mode === 'take' && (
            <Timer timer={timer} timeUp={timeUp} />
          )}
        </div>
        
        <div className="flex space-x-2">
         {mode === 'take' ? (
            <button
              onClick={() => setMode("create")}
              className={`flex items-center gap-2 px-4 py-2 bg-white border border-green-500 rounded-lg hover:bg-gray-50 transition-colors font-medium`}
            >
              <span className='text-green-500 text-xs'>Edit Exam</span>
            </button>
         ):(
          <div className="flex gap-4">
            {mode !== 'results' && ( 
              <div className="relative group">
                
                <button
                  onClick={() => setMode('results')}
                  className="flex items-center gap-2 px-4 py-2 border border-green-500 text-green-500 rounded-lg hover:bg-gray-50 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={questions.length === 0 }
                >
                  <FiBarChart2 size={16} />
                  <span className='text-green-500 text-xs'>View Results</span>
                </button>
                
                {/* Tooltip for disabled state */}
                {(questions.length === 0 || testStatus !== 'completed') && (
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                    {questions.length === 0 ? 'Add questions to view results' : 'Exam must be completed to view results'}
                  </div>
                )}
              </div>
            )}
            <button
              onClick={() => {
                setMode("take");
                setSubmitted(false);
                setSelectedAnswers({});
                setTimeUp(false);
              }}
              className="flex items-center gap-2 px-4 py-2 bg-green-500 border border-green-50 text-white rounded-lg hover:bg-gray-50 hover:text-green-500 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={questions.length === 0}
            >
              <span className='text-xs'>Preview Exam</span>
            </button>
          </div>
         )}
        </div>
      </div>

      {mode === 'create' ? (
        <div className="overflow-hidden">
         
          <div className="bg-white rounded-xl p-2">
            {/* Questions Sections */}
            {activeTab === 'questions' && (
              <div className="">
                {/* Questions list - now full height */}
                <div className="w-full h-full">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg text-gray-500 font-semibold">Questions ({questions.length})</h2>
                    <button
                      onClick={addQuestion}
                      className="flex items-center gap-2 p-2 bg-green-600 text-white hover:bg-green-700 rounded-lg border border-green-500 text-xs hover:scale-105 transition-all duration-300 ease-in-out"
                    >
                      <span className='text-xs'> + Add Questions </span>
                    </button>
                  </div>
                  {questions && questions.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-3 bg-gray-50">
                      {questions.map((q, index) => (
                        <div
                          key={q._id}
                          onClick={() => setCurrentQuestion(q._id)}
                          className={`relative overflow-hidden rounded-xl p-3 cursor-pointer transition-all duration-200 transform hover:-translate-y-0.5 ${
                            currentQuestion === q._id
                              ? 'bg-gradient-to-br from-green-600 to-green-500 text-white shadow-lg'
                              : 'bg-white hover:bg-gradient-to-br hover:from-green-50 hover:to-blue-50 border border-gray-200 shadow-sm'
                          }`}
                        >
                          {/* Floating question number */}
                          <div className={`absolute -top-1 -left-1 w-6 h-6 rounded-full flex items-center justify-center text-[0.65rem] font-bold ${
                            currentQuestion === q._id
                              ? 'bg-white text-green-600 shadow-md'
                              : 'bg-gradient-to-br from-green-500 to-blue-400 text-white shadow-sm'
                          }`}>
                            {index + 1}
                          </div>

                          {/* Question content */}
                          <div className="relative z-10">
                            {/* Question text */}
                            <h3 className={`text-[0.65rem] mb-2 leading-tight ${
                              currentQuestion === q._id ? 'text-white' : 'text-gray-800'
                            }`}>
                              {q.question || 'Add New Question'}
                            </h3>
                            
                            {/* Points and tags */}
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className={`px-2 py-0.5 rounded-full text-[0.6rem] font-semibold ${
                                currentQuestion === q._id
                                  ? 'bg-white/20 backdrop-blur-sm'
                                  : 'bg-purple-100 text-purple-800'
                              }`}>
                                {q.points} {q.points === 1 ? 'Pt' : 'Pts'}
                              </span>
                              
                              {q.tags.map(tag => (
                                <span
                                  key={tag}
                                  className={`px-1.5 py-0.5 rounded-full text-[0.6rem] font-medium ${
                                    currentQuestion === q._id
                                      ? 'bg-white/10 backdrop-blur-sm'
                                      : 'bg-blue-100 text-green-800'
                                  }`}
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* Glow effect for active card */}
                          {currentQuestion === q._id && (
                            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-green-400/20 to-transparent pointer-events-none" />
                          )}
                        </div>
                      ))}
                    </div> 
                    ):(
                      <div className="flex flex-col items-center justify-center p-8 bg-white rounded-xl border border-dashed border-gray-300 text-center">
                        <svg
                          className="w-16 h-16 text-gray-400 mb-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                          />
                        </svg>
                        <h3 className="text-lg font-medium text-gray-900 mb-1">No questions yet</h3>
                        <p className="text-sm text-gray-500 mb-4">
                          Get started by adding your first question
                        </p>
                        <button
                          onClick={addQuestion}
                          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-all"
                        >
                          <svg
                            className="-ml-1 mr-2 h-5 w-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                            />
                          </svg>
                          Add First Question
                        </button>
                      </div>
                    )}
                </div>
              </div>
            )}

            {/* Question Editor Modal */}
            <QuestionEditorModal
              isOpen={!!currentQuestion}
              // handleClose={() => setCurrentQuestion(null)}
              // currentQuestion={currentQuestion ? questions.find(q => q._id === currentQuestion) : null}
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

          </div> 
        </div>
      ) : mode === 'take' ? (
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex justify-between items-center mb-6">
           <div>
              <h2 className="text-2xl text-gray-600 font-semibold">{examDetails.title}</h2>
              {examDetails.description && (
                <p className="text-gray-600 mt-1">{examDetails.description}</p>
              )}
           </div>
            <button
              onClick={() => setFont(prev => !prev)}
            >
            {font ? <HiMagnifyingGlassMinus className='text-gray-600'/> : <HiMagnifyingGlassPlus  className='text-gray-600'/> }
            </button>
          </div>
          
          {font ? (
          <div className="space-y-8">
            {questions.map((q, index) => (
              <div key={q._id} className="border-b border-gray-200 pb-6 last:border-0">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-semibold text-gray-700">
                    {index + 1}. {q.question}
                    <span className="ml-2 text-sm font-normal text-gray-500">
                      ({q.points} point{q.points !== 1 ? 's' : ''})
                    </span>
                  </h3>
                </div>
                
                <div className="space-y-3">
                  {q.options.map((option, optionIndex) => (
                    <div 
                      key={optionIndex}
                      className={`p-3 rounded-lg cursor-pointer transition-all ${selectedAnswers[q._id] === option 
                        ? 'bg-green-100 border border-green-300' 
                        : 'bg-gray-50 hover:bg-gray-100 border border-transparent'}`}
                      onClick={() => handleAnswerSelect(q._id, option)}
                    >
                      <div className="flex items-center">
                        <div className={`w-5 h-5 rounded-full border mr-3 flex items-center justify-center 
                          ${selectedAnswers[q._id] === option 
                            ? 'bg-green-500 border-green-500' 
                            : 'border-gray-300'}`}>
                          {selectedAnswers[q._id] === option && (
                            <div className="w-2 h-2 bg-white rounded-full"></div>
                          )}
                        </div>
                        <span className="text-gray-700">{option}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div> 
          ) : (
          <div className="space-y-4">
            {questions.map((q, index) => (
              <div key={q._id} className="border-b border-gray-200 pb-4 last:border-0">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-xs font-semibold text-gray-700">
                    {index + 1}. {q.question}
                    <span className="ml-1 text-[0.65rem] font-normal text-gray-500">
                      ({q.points} pt{q.points !== 1 ? 's' : ''})
                    </span>
                  </h3>
                </div>
                
                <div className="space-y-1.5">
                  {q.options.map((option, optionIndex) => (
                    <div 
                      key={optionIndex}
                      className={`p-2 rounded-md cursor-pointer transition-all ${
                        selectedAnswers[q._id] === option 
                          ? 'bg-green-50 border border-green-200' 
                          : 'bg-gray-50 hover:bg-gray-100 border border-transparent'
                      }`}
                      onClick={() => handleAnswerSelect(q._id, option)}
                    >
                      <div className="flex items-center">
                        <div className={`w-4 h-4 rounded-full border mr-2 flex items-center justify-center ${
                          selectedAnswers[q._id] === option 
                            ? 'bg-green-500 border-green-500' 
                            : 'border-gray-300'
                        }`}>
                          {selectedAnswers[q._id] === option && (
                            <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                          )}
                        </div>
                        <span className="text-xs text-gray-700">{option}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          )}
          <button
            onClick={handleSubmitExam}
            disabled={Object.keys(selectedAnswers).length !== questions.length || timeUp}
            className={`mt-8 w-full py-3 rounded-lg font-medium ${
              Object.keys(selectedAnswers).length === questions.length 
                ? 'bg-green-600 hover:bg-green-700 text-white' 
                : 'bg-gray-200 text-gray-500 cursor-not-allowed'
            }`}
          >
            {timeUp ? 'Time Expired' : 'Submit Exam'}
          </button>
        </div>
      ) : mode === 'results' ? (
        <ExamResultsDashboard examDetails={examDetails} questions={questions} />
      ): mode === 'review' ? (
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-500 mb-2">Exam Results</h2>
            <div className={`text-3xl font-bold ${
              calculateScore().percentage >= examDetails.passingScore 
                ? 'text-green-600' 
                : 'text-red-600'
            }`}>
              {calculateScore().percentage}%
            </div>
            <p className="text-gray-600">
              You scored {calculateScore().earned} out of {calculateScore().total} points
            </p>
            <p className={`mt-2 font-medium ${
              calculateScore().percentage >= examDetails.passingScore 
                ? 'text-green-600' 
                : 'text-red-600'
            }`}>
              {calculateScore().percentage >= examDetails.passingScore 
                ? 'Congratulations! You passed!' 
                : `You need ${examDetails.passingScore}% to pass. Try again!`}
            </p>
          </div>

          <div className="space-y-8">
            {!font ? (
              <div className="space-y-8">
                {questions.map((q, index) => {
                  const isCorrect = selectedAnswers[q._id] === q.correctAnswer;
                  return (
                    <div 
                      key={q._id} 
                      className={`border rounded-lg p-3 ${
                        isCorrect 
                          ? 'border-green-200 bg-green-50' 
                          : 'border-red-200 bg-red-50'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-xs font-semibold text-gray-500">
                          {index + 1}. {q.question}
                          <span className="ml-1 text-[0.65rem] text-gray-500 font-normal">
                            ({q.points} pt{q.points !== 1 ? 's' : ''})
                          </span>
                        </h3>
                        <span className={`px-2 py-0.5 rounded-full text-[0.65rem] font-medium ${
                          isCorrect ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {isCorrect ? 'Correct' : 'Incorrect'}
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        {q.options.map((option, optionIndex) => {
                          let optionStyle = 'bg-gray-50 text-gray-500';
                          if (option === q.correctAnswer) {
                            optionStyle = 'bg-green-100 text-gray-500 border-green-300';
                          } else if (option === selectedAnswers[q._id]) {
                            optionStyle = 'bg-red-100 text-gray-500 border-red-300';
                          }

                          return (
                            <div 
                              key={optionIndex}
                              className={`p-2 rounded-md border text-xs ${optionStyle}`}
                            >
                              <div className="flex items-center">
                                <div className={`w-4 h-4 rounded-full border mr-2 flex items-center justify-center ${
                                  option === q.correctAnswer 
                                    ? 'bg-green-500 border-green-500' 
                                    : option === selectedAnswers[q._id] 
                                      ? 'bg-red-500 border-red-500' 
                                      : 'border-gray-300'
                                }`}>
                                  {(option === q.correctAnswer || option === selectedAnswers[q._id]) && (
                                    <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                                  )}
                                </div>
                                <span>{option}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {!isCorrect && q.explanation && (
                        <div className="mt-2 p-2 bg-green-50 rounded-md border border-green-200">
                          <p className="text-[0.65rem] font-medium text-green-800">Explanation:</p>
                          <p className="text-[0.65rem] text-green-700">{q.explanation}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ):(
              <div className="space-y-4">
                {questions.map((q, index) => {
                  const isCorrect = selectedAnswers[q._id] === q.correctAnswer;
                  return (
                    <div 
                      key={q._id} 
                      className={`border rounded-lg p-5 ${
                        isCorrect 
                          ? 'border-green-200 bg-green-50' 
                          : 'border-red-200 bg-red-50'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="text-lg text-gray-500 font-semibold">
                          {index + 1}. {q.question}
                          <span className="ml-2 text-sm text-gray-500 font-normal">
                            ({q.points} point{q.points !== 1 ? 's' : ''})
                          </span>
                        </h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          isCorrect ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {isCorrect ? 'Correct' : 'Incorrect'}
                        </span>
                      </div>

                      <div className="space-y-2">
                        {q.options.map((option, optionIndex) => {
                          let optionStyle = 'bg-gray-50 text-gray-500';
                          if (option === q.correctAnswer) {
                            optionStyle = 'bg-green-100 text-gray-500 border-green-300';
                          } else if (option === selectedAnswers[q._id]) {
                            optionStyle = 'bg-red-100 text-gray-500 border-red-300';
                          }

                          return (
                            <div 
                              key={optionIndex}
                              className={`p-3 rounded-lg border ${optionStyle}`}
                            >
                              <div className="flex items-center">
                                <div className={`w-5 h-5 rounded-full border mr-3 flex items-center justify-center ${
                                  option === q.correctAnswer 
                                    ? 'bg-green-500 border-green-500' 
                                    : option === selectedAnswers[q._id] 
                                      ? 'bg-red-500 border-red-500' 
                                      : 'border-gray-300'
                                }`}>
                                  {(option === q.correctAnswer || option === selectedAnswers[q._id]) && (
                                    <div className="w-2 h-2 bg-white rounded-full"></div>
                                  )}
                                </div>
                                <span>{option}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {!isCorrect && q.explanation && (
                        <div className="mt-3 p-3 bg-green-50 rounded-lg border border-green-200">
                          <p className="text-sm font-medium text-green-800">Explanation:</p>
                          <p className="text-sm text-green-700">{q.explanation}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-8 flex justify-center space-x-4">
            <button
              onClick={resetExam}
              className="bg-gray-100 border border-green-500 hover:bg-gray-200 rounded-lg text-gray-700 transition-colors"
            >
              <span className='text-xs'>Try Again</span>
            </button>
            <button
              onClick={() => setMode('create')}
              className="bg-green-600 hover:bg-green-700 rounded-lg text-white transition-colors"
            >
              <span className='text-xs'>Edit Exam</span>
            </button>
          </div>
        </div>
      ): null}
    </div>
    
  );
};

export default ExamBuilder;