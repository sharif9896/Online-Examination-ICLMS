const db = require("../config/db");

class QuizModel {
  static async getQuizzes() {
    const [rows] = await db.execute("SELECT * FROM quizzes");
    return rows;
  }
}

module.exports = QuizModel;
