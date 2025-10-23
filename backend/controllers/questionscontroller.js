import db from "../config/conn.js";

const addQUE = async (req, res) => {
  const { coursename, questions, opt1, opt2, opt3, opt4, correct_answer } =
    req.body;
  try {
    const [sqlcheck] = await db.query(
      `SELECT * FROM questions_tbl WHERE questions = '${questions}' AND coursename = '${coursename}'`
    );

    if (sqlcheck[0]) {
      return res.status(400).json({ error: "Questions has already exists.." });
    }

    const sql =
      "INSERT INTO questions_tbl (coursename, questions, opt1, opt2, opt3, opt4, correct_answer) VALUES (?, ?, ?, ?, ?, ?, ?)";
    const data = [
      coursename,
      questions,
      opt1,
      opt2,
      opt3,
      opt4,
      correct_answer,
    ];
    const [QUEdent] = await db.query(sql, data, (err, result) => {
      if (err) {
        console.log("Error in Updating the questions!");
      } else {
        console.log("Updated Successfully..", result);
      }
    });
    return res
      .status(200)
      .json({ message: "Questions Updated Successfully.." });
  } catch (err) {
    return res.status(400).json({ error: "Error in Inserting questions!" });
  }
};
const upQUE = async (req, res) => {
  const { coursename, questions, opt1, opt2, opt3, opt4, correct_answer } =
    req.body;
  const { id } = req.params;
  try {
    const sql = `UPDATE questions_tbl SET coursename = ${coursename}, questions = ${questions}, opt1 = ${opt1}, opt2 = ${opt2}, opt3 = ${opt3}, opt4 = ${opt4}, correct_answer = ${correct_answer} WHERE id = ${id}`;
    const [course] = await db.query(sql, (err, result) => {
      if (err) {
        console.log("Error in Updating a question!");
      } else {
        console.log("Updated Successfully..", result);
      }
    });
    return res.status(200).json({ message: "Updated Successfully.." });
  } catch (err) {
    return res.status(400).json({ error: "Error in Updating!" });
  }
};
const delQUE = async (req, res) => {
  const { id } = req.params;
  try {
    const sql = `DELETE FROM questions_tbl WHERE id = ${id}`;
    const [course] = await db.query(sql, (err, result) => {
      if (err) {
        console.log("Error in Deleting the question!");
      } else {
        console.log("Deleted Successfully..", result);
      }
    });
    return res.status(200).json({ message: "Deleted Successfully.." });
  } catch (err) {
    return res.status(400).json({ error: "Error in Deleting!" });
  }
};

const getquestions = async (req, res) => {
  // const { getall } = req.params;
  try {
    const [data] = await db.query("SELECT * FROM questions_tbl");
    // console.log(data);
    return res.status(200).json(data);
  } catch (er) {
    return res.status(400).json("Error in Fetching the questions");
  }
};

const getquestion = async (req, res) => {
  const { getall } = req.params;
  // console.log(getall);
  try {
    const mysql = `SELECT * FROM questions_tbl WHERE course_name = '${getall}' ORDER BY RAND() LIMIT 10`;
    const mysql2 = `SELECT exam_duration FROM course_exams_schedule_tbl WHERE coursename = '${getall}'`;
    const [data] = await db.query(mysql);
    const [data2] = await db.query(mysql2);
    const solid = data2.map((row)=> ({
      hours: row.exam_duration,
    }))
    // console.log(result);
    const formated = data.map((row) => ({
      id: row.id,
      question: row.questions,
      options: [row.opt1, row.opt2, row.opt3, row.opt4],
      answer: row.correct_answer,
    }));

    // console.log(data2);
    return res.status(200).json(formated);
  } catch (er) {
    return res.status(400).json("Error in Fetching the questions");
  }
};

const hourst = async (req,res) => {
  const {getalls} = req.params;
  try{
    const mysql = `SELECT exam_duration FROM course_exams_schedule_tbl WHERE coursename = '${getall}'`;
    const [data2] = await db.query(mysql);
    const solid = data2.map((row)=> ({
      hours: row.exam_duration,
    }))
    return res.status(200).json(solid);
  }catch(e){
  return res.status(400).json({error: "Error in Timing!"});
  }
}
export { addQUE, upQUE, delQUE, getquestions, getquestion, hourst};
