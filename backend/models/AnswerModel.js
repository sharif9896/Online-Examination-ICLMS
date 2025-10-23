const db = require("../config/db");

class AnswerModel {
  static async saveAnswer(studentId, quizId, questionId, answer, isCorrect) {
    const [rows] = await db.execute(
      "INSERT INTO student_answers (student_id, quiz_id, question_id, answer, is_correct) VALUES (?, ?, ?, ?, ?)",
      [studentId, quizId, questionId, answer, isCorrect]
    );
    return rows;
  }

  static async saveScore(studentId, quizId, score) {
    const [rows] = await db.execute(
      "INSERT INTO scores (student_id, quiz_id, score) VALUES (?, ?, ?)",
      [studentId, quizId, score]
    );
    return rows;
  }
}

module.exports = AnswerModel;
