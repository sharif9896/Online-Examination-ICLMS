import db from "../config/conn.js";

const submit = async (req, res) => {
  const { reg_no, name, class_name, department, course_exam, score } = req.body;
  //   console.log(reg_no, name, class_name, department, course_exam, score);
  try {
    const mysql = `INSERT INTO results_tbl (reg_no, name, class_name, department, course_exam, score) VALUES ('${reg_no}', '${name}', '${class_name}', '${department}', '${course_exam}', '${score}')`;
    const [result] = await db.query(mysql);
    // console.log(result);
    return res.status(200).json({ message: "Exam Submitted Successfully.." });
  } catch (err) {
    return res.status(400).json({ error: "Error in Submitting result!" });
  }
};

const results = async (req, res) => {
  try {
    const mysql = "SELECT * FROM results_tbl";
    const [result] = await db.query(mysql);
    return res.status(200).json({ result });
  } catch (err) {
    return res.status(400).json({ error: "Error in fetching result!" });
  }
};

const deleteresults = async (req, res) => {
  try {
    const mysql = "DELETE FROM results_tbl";
    const [result] = await db.query(mysql);
    return res
      .status(200)
      .json({ message: "All Results Deleted Successfully" });
  } catch (err) {
    return res.status(400).json({ error: "Error in fetching result!" });
  }
};

const deleteindresults = async (req, res) => {
  try {
    const { id } = req.params;
    const mysql = `DELETE FROM results_tbl WHERE id = '${id}'`;
    const [result] = await db.query(mysql);
    return res.status(200).json({ message: "Result Deleted Successfully" });
  } catch (err) {
    return res.status(400).json({ error: "Error in fetching result!" });
  }
};

export { submit, results, deleteresults, deleteindresults };
