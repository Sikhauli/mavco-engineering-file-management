import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { HiMagnifyingGlassMinus, HiMagnifyingGlassPlus } from 'react-icons/hi2';
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { API, EXAM_ENDPOINTS, getAxiosError } from "../../helpers/constants";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import Timer from '../../components/Timer';

const StudentExamInterface = () => {

  const { id } = useParams();
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const currentUser = useSelector((state) => state.user.value);

  // Exam state
  const [examDetails, setExamDetails] = useState({
    title: '',
    description: '',
    duration: 0,
    passingScore: 0,
  });
  const [questions, setQuestions] = useState([]);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [font, setFont] = useState(false);
  const [timer, setTimer] = useState(0);
  const [timeUp, setTimeUp] = useState(false);

  // Timer logic
  useEffect(() => {
    if (
      !submitted &&
      !timeUp &&
      examDetails.duration > 0 &&
      examDetails.date &&
      examDetails.time
    ) {
      const [hours, minutes] = examDetails.time.split(':').map(Number);
      const dateOnly = new Date(examDetails.date); // Just get the Y/M/D
  
      // Combine date and time in local time (SAST)
      const startTime = new Date(
        dateOnly.getFullYear(),
        dateOnly.getMonth(),
        dateOnly.getDate(),
        hours,
        minutes,
        0,
        0
      ).getTime(); // this is in **local time** (SAST if system is SAST)
  
      const examDurationMs = examDetails.duration * 60 * 1000;
      const endTime = startTime + examDurationMs;
  
      const interval = setInterval(() => {
        const now = Date.now(); 
        const remaining = Math.max(0, endTime - now);
        setTimer(remaining);
  
        if (remaining <= 0) {
          clearInterval(interval);
          setTimeUp(true);
          handleSubmitExam();
        }
      }, 1000);
  
      return () => clearInterval(interval);
    }
  }, [
    submitted,
    timeUp,
    examDetails.date,
    examDetails.time,
    examDetails.duration
  ]);
  
  // Save answers periodically
  useEffect(() => {
    if (!submitted && Object.keys(selectedAnswers).length > 0) {
      const interval = setInterval(() => {
        localStorage.setItem(`exam-${id}-answers`, JSON.stringify(selectedAnswers));
      }, 5000); // Auto-save every 5 seconds
      
      return () => clearInterval(interval);
    }
  }, [selectedAnswers, submitted, id]);

  // Load saved answers on component mount
  useEffect(() => {
    const savedAnswers = localStorage.getItem(`exam-${id}-answers`);
    if (savedAnswers) {
      setSelectedAnswers(JSON.parse(savedAnswers));
    }
    
    // Clean up on component unmount or submission
    return () => {
      if (submitted) {
        localStorage.removeItem(`exam-${id}-answers`);
      }
    };
  }, [id, submitted]);

  // Fetch exam data
  const fetchExam = async () => {
    try {
      dispatch(showLoading());
      const response = await API.get(`${EXAM_ENDPOINTS.get}${id}`);
      setExamDetails(response.data);
      setQuestions(response.data.questions);
      const userResult = response.data.results?.find(result => result.student === currentUser._id);
      const status = userResult?.status
      if(status === 'completed'){
        setSelectedAnswers(userResult.answers)
        setSubmitted(true)
      }
    } catch (error) {
      enqueueSnackbar(getAxiosError(error), { variant: "error" });
    } finally {
      dispatch(hideLoading());
    }
  };
  
  useEffect(() => {
    if (currentUser) {
      fetchExam();
    }
  }, [currentUser]);

  // Exam taking functions
  const handleAnswerSelect = (questionId, option) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: option
    }));
  };

  const calculateScore = () => {
    const totalPoints = questions.reduce((sum, q) => sum + q.points, 0);
    const earnedPoints = questions.reduce((sum, q) => {
      return sum + (selectedAnswers[q._id] === q.correctAnswer ? q.points : 0);
    }, 0);
    return {
      earned: earnedPoints,
      total: totalPoints,
      percentage: Math.round((earnedPoints / totalPoints) * 100)
    };
  };

  const handleSubmitExam= async () => {
    const score = calculateScore()
    try {
      dispatch(showLoading());
      await API.post(`${EXAM_ENDPOINTS.submit}/${id}`, {
        studentId: currentUser._id,
        answers: selectedAnswers,
        score: score.percentage
      });
      setSubmitted(true);
    } catch (error) {
      enqueueSnackbar(getAxiosError(error), { variant: "error" });
    } finally {
      dispatch(hideLoading());
    }
  };

  if (questions.length < 1) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-6">
        {/* Animated loading spinner */}
        <div className="relative w-16 h-16 mb-6">
          <div className="absolute inset-0 border-4 border-t-green-500 border-r-green-300 border-b-green-200 border-l-green-400 rounded-full animate-spin"></div>
          <div className="absolute inset-2 border-4 border-t-transparent border-r-transparent border-b-transparent border-l-transparent rounded-full"></div>
        </div>
        
        {/* Loading text with animated dots */}
        <div className="text-center space-y-2">
          <h3 className="text-xl font-medium text-gray-700 flex justify-center items-center">
            Preparing your exam
            <span className="flex space-x-1 ml-1">
              <span className="animate-bounce">.</span>
              <span className="animate-bounce" style={{ animationDelay: '0.2s' }}>.</span>
              <span className="animate-bounce" style={{ animationDelay: '0.4s' }}>.</span>
            </span>
          </h3>
          
          <p className="text-gray-500 max-w-md">
            {examDetails.title 
              ? `Loading questions for ${examDetails.title}`
              : "Fetching exam details"
            }
          </p>
          
          {/* Progress bar */}
          <div className="w-64 bg-gray-200 rounded-full h-2.5 mt-4 mx-auto">
            <div className="bg-green-600 h-2.5 rounded-full animate-pulse" style={{ width: '45%' }}></div>
          </div>
          
          {/* Help text for long waits */}
          <p className="text-xs text-gray-400 mt-6">
            Taking longer than expected? 
            <button 
              onClick={fetchExam}
              className="ml-1 text-green-600 hover:text-green-700 font-medium"
            >
              Refresh
            </button>
          </p>
        </div>
        
        {/* Exam info placeholder */}
        <div className="mt-8 bg-white p-6 rounded-xl shadow-sm border border-gray-200 w-full max-w-md animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
          <div className="h-4 bg-gray-100 rounded w-full mb-2"></div>
          <div className="h-4 bg-gray-100 rounded w-5/6 mb-2"></div>
          <div className="h-4 bg-gray-100 rounded w-2/3"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="flex justify-between items-center bg-white rounded-xl p-6 mb-4">
        <div className='flex gap-2'>
          {!submitted && <Timer timer={timer} timeUp={timeUp} />}
        </div>
        <button
          onClick={() => setFont(prev => !prev)}
          className="p-2 text-gray-600 hover:bg-gray-100 rounded-full"
        >
          {font ? <HiMagnifyingGlassMinus size={20} /> : <HiMagnifyingGlassPlus size={20} />}
        </button>
      </div>

      {!submitted ? (
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="mb-6">
            <h2 className="text-2xl text-gray-600 font-semibold">{examDetails.title}</h2>
            {examDetails.description && (
              <p className="text-gray-600 mt-1">{examDetails.description}</p>
            )}
          </div>
          
          <QuestionList 
            questions={questions}
            selectedAnswers={selectedAnswers}
            handleAnswerSelect={handleAnswerSelect}
            font={font}
          />
          
          <button
            onClick={handleSubmitExam}
            disabled={Object.keys(selectedAnswers).length !== questions.length || timeUp || submitted}
            className={`mt-8 w-full py-3 rounded-lg font-medium ${
              Object.keys(selectedAnswers).length === questions.length && !submitted
                ? 'bg-green-600 hover:bg-green-700 text-white' 
                : 'bg-gray-200 text-gray-500 cursor-not-allowed'
            }`}
          >
            {timeUp ? 'Time Expired' : submitted ? 'Submitted' : 'Submit Exam'}
          </button>
        </div>
      ) : (
        <ExamResults 
          examDetails={examDetails}
          questions={questions}
          selectedAnswers={selectedAnswers}
          calculateScore={calculateScore}
          font={font}
        />
      )}
    </div>
  );
};

// Sub-components
const QuestionList = ({ questions, selectedAnswers, handleAnswerSelect, font }) => {
  return (
    <div className={font ? "space-y-8" : "space-y-4"}>
      {questions.map((q, index) => (
        <QuestionItem
          key={q._id}
          question={q}
          index={index}
          selectedAnswer={selectedAnswers[q._id]}
          handleSelect={handleAnswerSelect}
          font={font}
        />
      ))}
    </div>
  );
};

const QuestionItem = ({ question, index, selectedAnswer, handleSelect, font }) => {
  return (
    <div className={`${font ? "border-b border-gray-200 pb-6 last:border-0" : "border-b border-gray-200 pb-4 last:border-0"}`}>
      <div className="flex justify-between items-start mb-4">
        <h3 className={`${font ? "text-lg" : "text-xs"} font-semibold text-gray-700`}>
          {index + 1}. {question.question}
          <span className={`${font ? "ml-2 text-sm" : "ml-1 text-[0.65rem]"} font-normal text-gray-500`}>
            ({question.points} point{question.points !== 1 ? 's' : ''})
          </span>
        </h3>
      </div>
      
      <div className={font ? "space-y-3" : "space-y-1.5"}>
        {question.options.map((option, optionIndex) => (
          <OptionItem
            key={optionIndex}
            option={option}
            questionId={question._id}
            selectedAnswer={selectedAnswer}
            handleSelect={handleSelect}
            font={font}
          />
        ))}
      </div>
    </div>
  );
};

const OptionItem = ({ option, questionId, selectedAnswer, handleSelect, font }) => {
  const isSelected = selectedAnswer === option;
  
  return (
    <div 
      className={`${font ? "p-3 rounded-lg" : "p-2 rounded-md"} cursor-pointer transition-all ${
        isSelected
          ? font 
            ? 'bg-green-100 border border-green-300' 
            : 'bg-green-50 border border-green-200'
          : 'bg-gray-50 hover:bg-gray-100 border border-transparent'
      }`}
      onClick={() => handleSelect(questionId, option)}
    >
      <div className="flex items-center">
        <div className={`${font ? "w-5 h-5 mr-3" : "w-4 h-4 mr-2"} rounded-full border flex items-center justify-center ${
          isSelected ? 'bg-green-500 border-green-500' : 'border-gray-300'
        }`}>
          {isSelected && (
            <div className={`${font ? "w-2 h-2" : "w-1.5 h-1.5"} bg-white rounded-full`}></div>
          )}
        </div>
        <span className={`${font ? "text-gray-700" : "text-xs text-gray-700"}`}>{option}</span>
      </div>
    </div>
  );
};

const ExamResults = ({ examDetails, questions, selectedAnswers, calculateScore, font }) => {
  const score = calculateScore();
  const passed = score.percentage >= examDetails.passingScore;
  
  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-500 mb-2">Exam Results</h2>
        <div className={`text-3xl font-bold ${passed ? 'text-green-600' : 'text-red-600'}`}>
          {score.percentage}%
        </div>
        <p className="text-gray-600">
          You scored {score.earned} out of {score.total} points
        </p>
        <p className={`mt-2 font-medium ${passed ? 'text-green-600' : 'text-red-600'}`}>
          {passed
            ? 'Congratulations! You passed!' 
            : `You need ${examDetails.passingScore}% to pass. Try again!`}
        </p>
      </div>

      <QuestionReview 
        questions={questions}
        selectedAnswers={selectedAnswers}
        font={font}
      />
    </div>
  );
};

const QuestionReview = ({ questions, selectedAnswers, font }) => {
  return (
    <div className={font ? "space-y-8" : "space-y-4"}>
      {questions.map((q, index) => {
        const isCorrect = selectedAnswers[q._id] === q.correctAnswer;
        
        return (
          <ReviewedQuestion
            key={q._id}
            question={q}
            index={index}
            selectedAnswer={selectedAnswers[q._id]}
            isCorrect={isCorrect}
            font={font}
          />
        );
      })}
    </div>
  );
};

const ReviewedQuestion = ({ question, index, selectedAnswer, isCorrect, font }) => {
  return (
    <div className={`${font ? "p-5 rounded-lg" : "p-3 rounded-lg"} border ${
      isCorrect ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'
    }`}>
      <div className="flex justify-between items-start mb-3">
        <h3 className={`${font ? "text-lg" : "text-xs"} font-semibold text-gray-500`}>
          {index + 1}. {question.question}
          <span className={`${font ? "ml-2 text-sm" : "ml-1 text-[0.65rem]"} font-normal text-gray-500`}>
            ({question.points} point{question.points !== 1 ? 's' : ''})
          </span>
        </h3>
        <span className={`px-2 ${font ? "py-1 text-xs" : "py-0.5 text-[0.65rem]"} rounded-full font-medium ${
          isCorrect ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          {isCorrect ? 'Correct' : 'Incorrect'}
        </span>
      </div>

      <div className={font ? "space-y-2" : "space-y-1.5"}>
        {question.options.map((option, optionIndex) => (
          <ReviewedOption
            key={optionIndex}
            option={option}
            correctAnswer={question.correctAnswer}
            selectedAnswer={selectedAnswer}
            font={font}
          />
        ))}
      </div>

      {!isCorrect && question.explanation && (
        <div className={`mt-3 ${font ? "p-3" : "p-2"} bg-green-50 rounded-lg border border-green-200`}>
          <p className={`${font ? "text-sm" : "text-[0.65rem]"} font-medium text-green-800`}>Explanation:</p>
          <p className={`${font ? "text-sm" : "text-[0.65rem]"} text-green-700`}>{question.explanation}</p>
        </div>
      )}
    </div>
  );
};

const ReviewedOption = ({ option, correctAnswer, selectedAnswer, font }) => {
  const isCorrectOption = option === correctAnswer;
  const isSelectedOption = option === selectedAnswer;
  
  let optionStyle = 'bg-gray-50 text-gray-500';
  if (isCorrectOption) {
    optionStyle = 'bg-green-100 text-gray-500 border-green-300';
  } else if (isSelectedOption) {
    optionStyle = 'bg-red-100 text-gray-500 border-red-300';
  }
  
  return (
    <div className={`${font ? "p-3 rounded-lg" : "p-2 rounded-md"} border ${optionStyle}`}>
      <div className="flex items-center">
        <div className={`${font ? "w-5 h-5 mr-3" : "w-4 h-4 mr-2"} rounded-full border flex items-center justify-center ${
          isCorrectOption 
            ? 'bg-green-500 border-green-500' 
            : isSelectedOption
              ? 'bg-red-500 border-red-500' 
              : 'border-gray-300'
        }`}>
          {(isCorrectOption || isSelectedOption) && (
            <div className={`${font ? "w-2 h-2" : "w-1.5 h-1.5"} bg-white rounded-full`}></div>
          )}
        </div>
        <span className={`${font ? "" : "text-xs"}`}>{option}</span>
      </div>
    </div>
  );
};

export default StudentExamInterface;
