const db = require("../config/db");

class StudentModel {
  static async createStudent(name, email) {
    const [rows] = await db.execute(
      "INSERT INTO students (name, email) VALUES (?, ?)",
      [name, email]
    );
    return rows;
  }

  static async getStudentByEmail(email) {
    const [rows] = await db.execute("SELECT * FROM students WHERE email = ?", [
      email,
    ]);
    return rows[0];
  }
}

module.exports = StudentModel;
