const Exam = require('../models/exam');
const Learners = require('../models/learner');
const Result = require('../models/result');
const { routeErrors, documentExists, asyncHandler } = require("../helpers/helper");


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
  const exams = await Exam.find()
  res.json(exams);
});

const getExam = asyncHandler(async (req, res) => {
  const examExists = await documentExists(res, req.params.id, Exam);
  if (!examExists) return;

  const exam = await Exam.findById(req.params.id)
  res.json(exam);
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

const deleteExam = asyncHandler(async (req, res) => {
  const examExists = await documentExists(res, req.params.id, Exam);
  if (!examExists) return;

  await Exam.findByIdAndDelete(req.params.id);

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
    }).sort({ date: 1 });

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
  getCurrentYearTestsByTrade
};

