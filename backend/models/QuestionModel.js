const db = require("../config/db");

class QuestionModel {
  static async getQuestionsByQuizId(quizId) {
    const [rows] = await db.execute(
      "SELECT * FROM questions WHERE quiz_id = ?",
      [quizId]
    );
    return rows;
  }
}

module.exports = QuestionModel;
