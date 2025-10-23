import db from "../config/conn.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import config from "../config.js";

// LOGIN
const login = async (req, res) => {
  const { reg_no, dob } = req.body;
  // console.log(reg_no, dob);
  // console.log(username, password);
  try {
    // Fetch user
    const [rows] = await db.query(
      "SELECT * FROM examinee_tbl WHERE reg_no = ? AND dob = ?",
      [reg_no, dob]
    );
   
    if (rows.length === 0) {
      return res
        .status(401)
        .json({ success: false, error: "Invalid username or password" });
    }

    const user = rows[0];

    const token = jwt.sign(
      {
        reg_no: user.reg_no,
      },
      config.JWT_USERPASSWORD,
      { expiresIn: "1d" }
    );

    return res
      .status(200)
      .json({ success: true, message: "Login successful!", user, token });
  } catch (e) {
    return res
      .status(500)
      .json({ success: false, error: "Error in login: " + e.message });
  }
};
const addSTU = async (req, res) => {
  const { name, reg_no, dob, class_dpt, course_exam, image } = req.body;
  try {
    const [sqlcheck] = await db.query(
      `SELECT * FROM examinee_tbl WHERE reg_no = '${reg_no}' AND name = '${name}'`
    );

    if (sqlcheck[0]) {
      return res.status(400).json({ error: "Student has already exists.." });
    }

    const sql =
      "INSERT INTO examinee_tbl (name, reg_no, dob, class_dpt, course_exam, image) VALUES (?, ?, ?, ?, ?, ?)";
    const data = [name, reg_no, dob, class_dpt, course_exam, image];
    const [student] = await db.query(sql, data, (err, result) => {
      if (err) {
        console.log("Error in Inserting Student!");
      } else {
        console.log("Inserted Successfully..", result);
      }
    });
    return res.status(200).json({ message: "Inserted Successfully.." });
  } catch (err) {
    return res.status(400).json({ error: "Error in Inserting!" });
  }
};
const upSTU = async (req, res) => {
  const { name, reg_no, dob, class_dpt, course_exam, image } = req.body;
  const { reg_no_no } = req.params;
  try {
    const sql = `UPDATE examinee_tbl SET name = ${name}, reg_no = ${reg_no}, dob = ${dob}, class_dpt = ${class_dpt}, course_exam = ${course_exam}, image = ${image} WHERE reg_no_no = ${reg_no_no}`;
    const [course] = await db.query(sql, (err, result) => {
      if (err) {
        console.log("Error in Updating Student!");
      } else {
        console.log("Updated Successfully..", result);
      }
    });
    return res.status(200).json({ message: "Updated Successfully.." });
  } catch (err) {
    return res.status(400).json({ error: "Error in Updating!" });
  }
};
const delSTU = async (req, res) => {
  const { reg_no_no } = req.params;
  try {
    const sql = `DELETE FROM examinee_tbl WHERE reg_no_no = ${reg_no_no}`;
    const [course] = await db.query(sql, (err, result) => {
      if (err) {
        console.log("Error in Deleting Student!");
      } else {
        console.log("Deleted Successfully..", result);
      }
    });
    return res.status(200).json({ message: "Deleted Successfully.." });
  } catch (err) {
    return res.status(400).json({ error: "Error in Deleting!" });
  }
};

const getSTU = async (req, res) => {
  try {
    const [students] = await db.query("SELECT * FROM examinee_tbl");
    return res.status(200).json(students);
  } catch (er) {
    return res.status(500).json({ error: "Error in Getting Students!" });
  }
};

const logout = async (req, res) => {
  try {
    res.clearCookie("jwt");
    return res.status(200).json({ message: "Logout Sucessfully.." });
  } catch (e) {
    return res.status(500).json({ error: "Error in logout!" });
  }
};

export { addSTU, upSTU, delSTU, login, logout, getSTU };
