import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
// import { db } from "../db.js";
import {
  jsonToWorkbook,
  workbookToFile,
  workbookFromFile,
} from "../utils/excel.js";
import db from "../config/conn.js";

const examsRouter = express.Router();

// Ensure uploads folder exists
const dir = "uploads";
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

// Multer setup
const upload = multer({ dest: "uploads/" });

examsRouter.post("/import", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    console.log("✅ File uploaded:", req.file);

    // Read Excel
    const filePath = req.file.path;
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const sheet = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

    console.log("✅ Parsed Excel Data:", sheet);

    for (let row of sheet) {
      await db.query(
        `INSERT INTO course_exams_schedule_tbl
         (id, coursename, course_program, exam_title, exam_duration, exam_Qs_limit)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           coursename=VALUES(coursename),
           course_program=VALUES(course_program),
           exam_title=VALUES(exam_title),
           exam_duration=VALUES(exam_duration),
           exam_Qs_limit=VALUES(exam_Qs_limit)`,
        [
          row.id || null,
          row.coursename,
          row.course_program,
          row.exam_title,
          row.exam_duration,
          row.exam_Qs_limit,
        ]
      );
    }
    res.json({ message: "File uploaded and parsed successfully", data: sheet });
  } catch (err) {
    console.error("❌ Import error:", err);
    res.status(500).json({ error: "Upload failed" });
  }
});

// multer for uploads
// const storage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     const dir = "uploads";
//     if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
//     cb(null, dir);
//   },
//   filename: (req, file, cb) => {
//     const ext = path.extname(file.originalname || ".xlsx");
//     cb(null, `import_${Date.now()}${ext}`);
//   },
// });
// const upload = multer({ storage });

// EXPORT -> Excel download
examsRouter.get("/export", async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `SELECT id, coursename, course_program, exam_title, exam_duration, exam_Qs_limit
       FROM course_exams_schedule_tbl
       ORDER BY id ASC`
    );
    const wb = jsonToWorkbook(rows);
    const fp = workbookToFile(wb, "exports", `exams_${Date.now()}.xlsx`);
    res.download(fp, path.basename(fp));
  } catch (e) {
    next(e);
  }
});

// // Ensure uploads folder exists
// const dir = "uploads";
// if (!fs.existsSync(dir)) {
//   fs.mkdirSync(dir, { recursive: true });
// }

// const upload = multer({ dest: "uploads/" });

// examsRouter.post("/import", upload.single("file"), async (req, res) => {
//   try {
//     if (!req.file) {
//       return res.status(400).json({ message: "No file uploaded" });
//     }

//     const filePath = req.file.path;
//     const workbook = XLSX.readFile(filePath);
//     const sheet = workbook.Sheets[workbook.SheetNames[0]];
//     const rows = XLSX.utils.sheet_to_json(sheet);

//     console.log("Parsed rows:", rows);

//     for (let row of rows) {
//       await pool.query(
//         `INSERT INTO course_exams_schedule_tbl
//          (id, coursename, course_program, exam_title, exam_duration, exam_Qs_limit)
//          VALUES (?, ?, ?, ?, ?, ?)
//          ON DUPLICATE KEY UPDATE
//            coursename=VALUES(coursename),
//            course_program=VALUES(course_program),
//            exam_title=VALUES(exam_title),
//            exam_duration=VALUES(exam_duration),
//            exam_Qs_limit=VALUES(exam_Qs_limit)`,
//         [
//           row.id || null,
//           row.coursename,
//           row.course_program,
//           row.exam_title,
//           row.exam_duration,
//           row.exam_Qs_limit,
//         ]
//       );
//     }

//     fs.unlinkSync(filePath);
//     res.json({ message: "Import successful" });
//   } catch (err) {
//     console.error("❌ Import error:", err);
//     res.status(500).json({ message: "Server error", error: err.message });
//   }
// });

export default examsRouter;
