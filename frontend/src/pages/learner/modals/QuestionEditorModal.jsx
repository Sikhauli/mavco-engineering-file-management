
// Hooks
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";

// Helpers
import {
  API,
  EXAM_ENDPOINTS,
  LEARNER_ENDPOINTS,
  getAxiosError,
} from "../../../helpers/constants";
import { hideLoading, showLoading } from "../../../redux/slices/loadingSlice";


import { AiOutlineDelete } from "react-icons/ai";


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

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(showLoading());
    try {
      if (currentQuestion._id.includes('temp-')) {
        // New question - create via API
        const response = await API.post(EXAM_ENDPOINTS.addQuestions, {
          ...localQuestion,
          examId: currentExamId
        });
        enqueueSnackbar('Question created successfully', { variant: "success" });
      } else {
        // Existing question - update via API
        await API.patch(
          `${EXAM_ENDPOINTS.updateQuestion}/${currentQuestion._id}/${currentExamId}`,
          localQuestion
        );        
        enqueueSnackbar('Question updated successfully', { variant: "success" });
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
      title: "DELETE QUESTION",
      message: "Are you sure you want to do this?",
      buttons: [
        {
          label: "Confirm",
          onClick: () => {
            dispatch(showLoading());
            API.delete(
              `${EXAM_ENDPOINTS.deleteQuestion}/${currentQuestion._id}/${currentExamId}`
            )
              .then(() => {
                enqueueSnackbar("Successfully deleted!", {
                  variant: "success",
                });
                fetchTest();
              })
              .catch((error) => {
                enqueueSnackbar(getAxiosError(error), { variant: "error" });
              })
              .finally(() => {
                dispatch(hideLoading());
              });
          },
        },
        {
          label: "Cancel",
          onClick: () => {},
        },
      ],
      closeOnEscape: true,
      closeOnClickOutside: true,
      overlayClassName: "react-confirm-alert-overlay",
      customUI: ({ onClose, title, message, buttons }) => {
        return (
          <div className="custom-ui">
            <h1>{title}</h1>
            <p>{message}</p>
            <div className="button-group">
              {buttons.map((button, i) => (
                <button
                  key={i}
                  className={i === 0 ? "confirm-button" : "cancel-button"}
                  onClick={() => {
                    button.onClick();
                    onClose();
                  }}
                >
                  {button.label}
                </button>
              ))}
            </div>
          </div>
        );
      },
    });
  };
  


  if (!isOpen || !currentQuestion) return null;

  return (
    <div
      id="question-editor-modal"
      tabIndex="-1"
      aria-hidden={!isOpen}
      className={`${isOpen ? 'flex' : 'hidden'} fixed inset-0 z-50 bg-black/30 backdrop-blur-sm justify-center items-center w-full h-full`}
    >
      <div className="relative p-4 w-full max-w-2xl">
        <div className="relative bg-white rounded-lg shadow-sm w-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b bg-green-500 rounded-t">
            <h3 className="text-2xl font-semibold text-white">
              {questions.findIndex(q => q.id === localQuestion.id || q._id === localQuestion._id) + 1}. Edit Question
            </h3>
            <button
              className="text-white hover:text-gray-300 text-xs"
              onClick={handleClose}
            >
              ✕
            </button>
          </div>

          {/* Content */}
          <form className="p-4" onSubmit={handleSubmit}>
            {/* Question Text */}
            <div className="mb-3">
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Question Text
              </label>
              <textarea
                value={localQuestion.question}
                onChange={(e) => setLocalQuestion({...localQuestion, question: e.target.value})}
                className="w-full px-2 py-1 text-xs text-gray-700 border border-gray-300 rounded-md focus:ring-1 focus:ring-green-400 focus:outline-none h-16"
                placeholder="Enter your question"
                required
              />
            </div>

            {/* Options */}
            <div className="mb-3">
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Options
              </label>
              <div className="grid grid-cols-2 gap-2">
                {localQuestion.options.map((option, index) => (
                  <div key={index} className="flex items-center gap-1">
                    <input
                      type="radio"
                      name={`correct-${localQuestion._id}`}
                      checked={localQuestion.correctAnswer === option}
                      onChange={() => setLocalQuestion({...localQuestion, correctAnswer: option})}
                      className="h-3 w-3 text-green-600 focus:ring-green-400"
                      disabled={!option}
                    />
                    <input
                      type="text"
                      value={option}
                      onChange={(e) => {
                        const newOptions = [...localQuestion.options];
                        newOptions[index] = e.target.value;
                        setLocalQuestion({
                          ...localQuestion,
                          options: newOptions,
                          // Clear correct answer if it was the modified option
                          correctAnswer: localQuestion.correctAnswer === localQuestion.options[index] ? '' : localQuestion.correctAnswer
                        });
                      }}
                      className="flex-1 px-2 py-1 text-xs text-gray-700 border border-gray-300 rounded-md focus:ring-1 focus:ring-green-400 focus:outline-none"
                      placeholder={`Option ${index + 1}`}
                    />
                    <button
                      type="button"
                      onClick={() => removeOption(localQuestion.id, index)}
                      className="text-red-500 hover:text-red-700 text-xs p-1"
                      title="Delete Option"
                    >
                      <AiOutlineDelete size={14} className='text-red-500'/>
                    </button>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setLocalQuestion({
                  ...localQuestion,
                  options: [...localQuestion.options, '']
                })}
                className="mt-1 text-xs text-green-600 hover:text-green-800"
              >
                + Add another option
              </button>
            </div>

            {/* Meta Fields */}
            <div className="grid grid-cols-3 gap-2 mb-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Points
                </label>
                <input
                  type="number"
                  min="1"
                  value={localQuestion.points}
                  onChange={(e) => setLocalQuestion({
                    ...localQuestion,
                    points: parseInt(e.target.value) || 1
                  })}
                  className="w-full px-2 py-1 text-xs text-gray-700 border border-gray-300 rounded-md focus:ring-1 focus:ring-green-400 focus:outline-none"
                />
              </div>

              <div className="">
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Tags (comma separated)
                </label>
                <input
                  type="text"
                  value={localQuestion.tags.join(', ')}
                  onChange={(e) => setLocalQuestion({
                    ...localQuestion,
                    tags: e.target.value.split(',').map(tag => tag.trim())
                  })}
                  className="w-full px-2 py-1 text-xs text-gray-700 border border-gray-300 rounded-md focus:ring-1 focus:ring-green-400 focus:outline-none"
                />
              </div>

              {/* Correct Answer */}
              <div className="mb-3">
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Correct Answer
                </label>
                <select
                  value={localQuestion.correctAnswer}
                  onChange={(e) => setLocalQuestion({
                    ...localQuestion,
                    correctAnswer: e.target.value
                  })}
                  className="w-full px-2 py-1 text-xs text-gray-700 border border-gray-300 rounded-md focus:ring-1 focus:ring-green-400 focus:outline-none"
                >
                  <option value="">Select correct answer</option>
                  {localQuestion.options
                    .filter(opt => opt)
                    .map((option, idx) => (
                      <option key={idx} value={option}>
                        Option {idx + 1}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            {/* Explanation */}
            <div className="mb-4">
              <label className="block text-xs font-medium text-gray-700 mb-1">
                Explanation
              </label>
              <textarea
                value={localQuestion.explanation}
                onChange={(e) => setLocalQuestion({
                  ...localQuestion,
                  explanation: e.target.value
                })}
                className="w-full px-2 py-1 text-xs text-gray-700 border border-gray-300 rounded-md focus:ring-1 focus:ring-green-400 focus:outline-none h-16"
                placeholder="Explain why this is the correct answer"
              />
            </div>

            {/* Actions */}
            <div className="flex justify-between items-center">
              <button
                type="button"
                onClick={() => deleteQuestion(currentQuestion._id)}
                disabled={currentQuestion._id.includes('temp-')}
                className="px-3 py-1 text-xs bg-red-600 hover:bg-red-700 text-white rounded-md disabled:opacity-50"
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-3 py-1 text-xs bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1 text-xs bg-green-600 hover:bg-green-700 text-white rounded-md"
                >
                  {currentQuestion._id.includes('temp-') ? "Create Question" : "Update Question"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
