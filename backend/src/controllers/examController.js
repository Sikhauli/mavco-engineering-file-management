const Exam = require('../models/exam');
const Learners = require('../models/learner');
const Result = require('../models/result');
const { routeErrors, documentExists, asyncHandler, isSuperAdmin } = require("../helpers/helper");
const { USERS, ADMIN_PERMISSIONS } = require("../utils/constants");


const createExam = asyncHandler(async (req, res) => {

  const { subject } = req.body;

  const participantCount = await Learners.countDocuments({
    tradeDescription: new RegExp(`^${subject}$`, 'i')
  });

  const exam = await Exam.create({
    ...req.body,
    participants: participantCount
  });
  res.status(201).json({ success: true, data: exam });
});

const getAllExams = asyncHandler(async (req, res) => {
  const exams = await Exam.find().populate("results")
  res.json(exams);
});

const getExam = asyncHandler(async (req, res) => {
  const examExists = await documentExists(res, req.params.id, Exam);
  if (!examExists) return res.status(404).json({ message: "Exam not found." });

  const isSuperAdmin = [
    USERS.ADMIN, 
    USERS.SUPER_ADMIN
  ].includes(req.user.type);

  if (isSuperAdmin) {
    const exam = await Exam.findById(req.params.id)
      .populate({
        path: 'results',
        populate: {
          path: 'student',
          model: 'Learner'
        }
      });

    return res.json(exam);
  } else {
    // Non-admin: return exam with only *this student's* result
    const exam = await Exam.findById(req.params.id).lean(); 

    const studentResult = await Result.findOne({
      test: req.params.id,
      student: req.user._id
    })

    // Attach the specific student's result
    exam.results = studentResult ? [studentResult] : [];

    return res.json(exam);
  }
});

const updateExam = asyncHandler(async (req, res) => {
  const examExists = await documentExists(res, req.params.id, Exam);
  if (!examExists) return;

  const exam = await Exam.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  res.json(exam);
});

const submitResults = asyncHandler(async (req, res) => {

  const { studentId, answers, score } = req.body;
  const examId = req.params.id;
 
  // Find the exam
  const exam = await Exam.findById(examId);
  if (!exam) {
    return res.status(404).json({ message: 'Exam not found' });
  }
  
  // Check if result already exists
  const existingResult = await Result.findOne({
    student: studentId,
    test: examId
  });
  
  if (existingResult) {
    return res.status(400).json({ message: 'Exam already submitted' });
  }
  
  // Create new result
  const result = await Result.create({
    student: studentId,
    test: examId,
    answers,
    score,
    status: 'completed' 
  });
  
  // Update exam with a single result reference
  await Exam.findByIdAndUpdate(
    examId,
    { 
      $push: { results: result._id },
      $inc: { completed: 1 },
    },
    { new: true }
  );

  res.status(201).json({
    message: 'Exam submitted successfully',
  });
})

const deleteExam = asyncHandler(async (req, res) => {
  const examExists = await documentExists(res, req.params.id, Exam);
  if (!examExists) return;

  await Exam.findOneAndDelete({ _id: req.params.id });

  res.json({ success: true, data: {} });
});

const addQuestion = asyncHandler(async (req, res) => {

  const { options, correctAnswer, examId } = req.body;

  const examExists = await documentExists(res, examId, Exam);
  if (!examExists) return;

  
  if (!options.includes(correctAnswer)) {
    return routeErrors(res, 400, "Correct answer must be one of the options");
  }

  const newQuestion = { ...req.body };

  examExists.questions.push(newQuestion);
  await examExists.save();

  res.status(201).json({ success: true, data: newQuestion });
});

const updateQuestion = asyncHandler(async (req, res) => {

  const { examId, id: questionId } = req.params;
  const { options, correctAnswer } = req.body;

  const exam = await Exam.findById(examId);
  if (!exam) return routeErrors(res, 404, "Exam not found");

  const question = exam.questions.id(questionId);
  if (!question) return routeErrors(res, 404, "Question not found in exam");

  if (options && correctAnswer && !options.includes(correctAnswer)) {
    return routeErrors(res, 400, "Correct answer must be one of the options");
  }

  // 4. Update fields manually
  Object.assign(question, req.body);

  await exam.save();

  res.status(200).json({ success: true, data: question });
});

const deleteQuestion = asyncHandler(async (req, res) => {

  const exam = await Exam.findById(req.params.examId);
  if (!exam) {
    return routeErrors(res, 404, "Exam not found");
  }

  const questionIndex = exam.questions.findIndex(
    q => q._id.toString() === req.params.id
  );

  if (questionIndex === -1) {
    return routeErrors(res, 404, "Question not found in this exam");
  }

  // Remove the question from the embedded array
  exam.questions.splice(questionIndex, 1);
  await exam.save();

  res.json({ success: true, data: {} });
});

const getCurrentYearTestsByTrade = asyncHandler(async (req, res) => {
  try {
    const { _id } = req.user;

    // Validate student exists
    const student = await documentExists(res, _id, Learners);
    if (!student) return res.status(400).json({ error: "No learner not found" });

    // Calculate current year boundaries
    const currentYear = new Date().getFullYear();
    const yearStart = new Date(currentYear, 0, 1);    // Jan 1
    const yearEnd = new Date(currentYear, 11, 31);    // Dec 31

    // Find matching tests
    const tests = await Exam.find({
      subject: student.tradeDescription,
      status: { $in: ['upcoming', 'completed'] },
      date: { $gte: yearStart, $lte: yearEnd }
    }).sort({ date: 1 }).populate("results")

    // Enhance with student scores
    const enhancedTests = await Promise.all(
      tests.map(async test => {
        if (test.status !== 'completed') return test;
        
        const result = await Result.findOne({
          test: test._id,
          student: _id
        }).select('score');

        return result ? { ...test.toObject(), score: result.score } : test;
      })
    );

    return res.status(200).json(enhancedTests);

  } catch (error) {
    return routeErrors(res, error, 'Failed to fetch tests');
  }
});


module.exports = {
  createExam,
  getAllExams,
  getExam,
  updateExam,
  deleteExam,
  addQuestion,
  updateQuestion,
  deleteQuestion,
  getCurrentYearTestsByTrade,
  submitResults
};

