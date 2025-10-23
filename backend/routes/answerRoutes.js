const express = require("express");
const router = express.Router();
const AnswerModel = require("../models/AnswerModel");
const QuestionModel = require("../models/QuestionModel");

router.post("/submit", async (req, res) => {
  try {
    const { studentId, quizId, answers } = req.body;
    let score = 0;

    for (let ans of answers) {
      const question = await QuestionModel.getQuestionsByQuizId(quizId);
      const correctAnswer = question.find(
        (q) => q.id === ans.questionId
      )?.correct_answer;

      const isCorrect = ans.answer === correctAnswer;
      if (isCorrect) score++;

      await AnswerModel.saveAnswer(
        studentId,
        quizId,
        ans.questionId,
        ans.answer,
        isCorrect
      );
    }

    await AnswerModel.saveScore(studentId, quizId, score);

    res.json({ message: "Quiz submitted successfully", score });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
