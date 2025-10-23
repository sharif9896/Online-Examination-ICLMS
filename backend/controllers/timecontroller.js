import db from "../config/conn.js";

const hourst = async (req, res) => {
  const { getalls } = req.params;
  // console.log(getalls);
  try {
    const mysql = `SELECT exam_duration FROM course_exams_schedule_tbl WHERE coursename LIKE '${getalls}'`;
    const [data2] = await db.query(mysql);
    const solid = data2.map((row) => ({
      hours: row.exam_duration,
    }));
    return res.status(200).json(solid);
    // return res.status(200).json(data2);
  } catch (e) {
    return res.status(400).json({ error: "Error in Timing!" });
  }
};
export { hourst };
