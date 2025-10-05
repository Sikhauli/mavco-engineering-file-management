const express = require('express');
const router = express.Router();
const {
  createExam,
  getAllExams,
  getExam,
  updateExam,
  deleteExam,
  addQuestion,
  updateQuestion,
  deleteQuestion,
  submitResults,
  getCurrentYearTestsByTrade
} = require('../controllers/examController');

const {
  adminAuthentication,
  userAuthentication
} = require('../Middleware/authVerification');

// Learner user routes
router.get('/student-tests', userAuthentication, getCurrentYearTestsByTrade);
router.post('/submit/:id', userAuthentication, submitResults)
router.get('/:id', userAuthentication, getExam);

// Admin routes
router.get('/', adminAuthentication, getAllExams);
router.post('/', adminAuthentication, createExam);
router.patch('/:id', adminAuthentication, updateExam);
router.delete('/:id', adminAuthentication, deleteExam);

// Question management routes
router.post('/:examId/questions', adminAuthentication, addQuestion);
router.patch('/questions/:id/:examId', adminAuthentication, updateQuestion);
router.delete('/questions/:id/:examId', adminAuthentication, deleteQuestion);

module.exports = router;