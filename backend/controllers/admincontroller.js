// authController.js
// const db = require('./db');
// const bcrypt = require('bcrypt');
import bcrypt from "bcrypt";
import db from "../config/conn.js";

// SIGNUP
const signup = async (req, res) => {
  const { username, password } = req.body;

  try {
    const [adminexist] = await db.query(
      "SELECT username FROM admin WHERE username = ?",
      [username]
    );
    if (adminexist[0]) {
      return res.status(400).json({ error: "User is already Exists" });
    }
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert into DB
    const [result] = await db.query(
      "INSERT INTO admin (username, password) VALUES (?, ?)",
      [username, hashedPassword]
    );

    return res
      .status(200)
      .json({ success: true, message: "Signed up successfully!" });
  } catch (e) {
    return res
      .status(500)
      .json({ success: false, error: "Error in signup: " + e.message });
  }
};

// LOGIN
const login = async (req, res) => {
  const { username, password } = req.body;
  // console.log(username, password);
  try {
    // Fetch user
    const [rows] = await db.query("SELECT * FROM admin WHERE username = ?", [
      username,
    ]);

    if (rows.length === 0) {
      return res
        .status(401)
        .json({ success: false, error: "Invalid username or password" });
    }

    const user = rows[0];

    // Compare password
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res
        .status(401)
        .json({ success: false, error: "Invalid username or password" });
    }

    return res
      .status(200)
      .json({ success: true, message: "Login successful!", user });
  } catch (e) {
    return res
      .status(500)
      .json({ success: false, error: "Error in login: " + e.message });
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

export { signup, login, logout };
