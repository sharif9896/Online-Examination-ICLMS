import db from "../config/conn.js";

const addCE = async (req, res) => {
  const {
    coursename,
    course_program,
    exam_title,
    exam_duration,
    exam_Qs_limit,
  } = req.body;
  try {
    const [sqlcheck] = await db.query(
      `SELECT * FROM course_exams_schedule_tbl WHERE coursename = '${coursename}' AND course_program = '${course_program}'`
    );

    if (sqlcheck[0]) {
      return res.status(400).json({ error: "Course has already exists.." });
    }

    const sql =
      "INSERT INTO course_exams_schedule_tbl (coursename, course_program, exam_title, exam_duration, exam_Qs_limit) VALUES (?, ?, ?, ?, ?)";
    const data = [
      coursename,
      course_program,
      exam_title,
      exam_duration,
      exam_Qs_limit,
    ];
    const [course] = await db.query(sql, data, (err, result) => {
      if (err) {
        console.log("Error in Inserting an exam!");
      } else {
        console.log("Inserted Successfully..", result);
      }
    });
    return res.status(200).json({ message: "Inserted Successfully.." });
  } catch (err) {
    return res.status(400).json({ error: "Error in Inserting!" });
  }
};
const upCE = async (req, res) => {
  const {
    coursename,
    course_program,
    exam_title,
    exam_duration,
    exam_Qs_limit,
  } = req.body;
  const { id } = req.params;
  try {
    const sql = `UPDATE course_exams_schedule_tbl SET coursename = ${coursename}, course_program = ${course_program}, exam_title = ${exam_title}, exam_duration = ${exam_duration}, exam_Qs_limit = ${exam_Qs_limit} WHERE id = ${id}`;
    const [course] = await db.query(sql, (err, result) => {
      if (err) {
        console.log("Error in Updating an exam!");
      } else {
        console.log("Updated Successfully..", result);
      }
    });
    return res.status(200).json({ message: "Updated Successfully.." });
  } catch (err) {
    return res.status(400).json({ error: "Error in Updating!" });
  }
};
const delCE = async (req, res) => {
  const { id } = req.params;
  try {
    const sql = `DELETE FROM course_exams_schedule_tbl WHERE id = ${id}`;
    const [course] = await db.query(sql, (err, result) => {
      if (err) {
        console.log("Error in Deleting an exam!");
      } else {
        console.log("Deleted Successfully..", result);
      }
    });
    return res.status(200).json({ message: "Deleted Successfully.." });
  } catch (err) {
    return res.status(400).json({ error: "Error in Deleting!" });
  }
};

const getCOU = async (req, res) => {
  try {
    const sql = "SELECT * FROM course_exams_schedule_tbl";
    const [courses] = await db.query(sql);
    return res.status(200).json(courses);
  } catch (err) {
    return res.status(400).json({ error: "Error in Fetching Courses!" });
  }
};

export { addCE, upCE, delCE, getCOU };
