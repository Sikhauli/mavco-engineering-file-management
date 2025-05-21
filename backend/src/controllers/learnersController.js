const Learner = require("../models/learner");
const { routeErrors, documentExists, parseExcelAndSave} = require("../helpers/helper");

require("dotenv").config();

async function getLearners(req, res) {
    try {
        const learners = await Learner.find().populate("editor");
        res.status(200).json(learners);
    } catch (error) {
        routeErrors(res, error);
    }
}

async function uploadLearners(req, res) {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });

    try {
      const editorId = req.body.editor
      await parseExcelAndSave(req.file.buffer, editorId);
      res.json({ message: "Learners uploaded successfully!" });
    } catch (error) {
      routeErrors(res, error)
    }
}

async function addLearner(req, res) {
    try {
        // Create a new learner
        const learner = new Learner(req.body);
        await learner.save();
        res.status(201).json(learner);
    } catch (error) {
        routeErrors(res, error);
    }
}

async function getLearner(req, res) {
    try {
        // Fetch a single learner by ID
        const learner = await Learner.findById(req.params.id);
        if (!learner) {
            return res.status(404).json({ message: "Learner not found" });
        }
        res.status(200).json(learner);
    } catch (error) {
        routeErrors(res, error);
    }
}

async function updateLearner(req, res) {
    try {
        // Update a learner by ID
        const learner = await Learner.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!learner) {
            return res.status(404).json({ message: "Learner not found" });
        }
        res.status(200).json(learner);
    } catch (error) {
        routeErrors(res, error);
    }
}

async function deleteLearner(req, res) {
    try {
        // Delete a learner by ID
        const learner = await Learner.findByIdAndDelete(req.params.id);
        if (!learner) {
            return res.status(404).json({ message: "Learner not found" });
        }
        res.status(200).json({ message: "Learner deleted successfully" });
    } catch (error) {
        routeErrors(res, error);
    }
}

module.exports = {
    getLearners,
    addLearner,
    getLearner,
    updateLearner,
    deleteLearner,
    uploadLearners
  };