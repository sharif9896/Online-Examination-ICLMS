import express from "express";
import {
  addSTU,
  delSTU,
  getSTU,
  login,
  logout,
  upSTU,

} from "../controllers/studentcontroller.js";
import path from "path";
import { spawn } from "child_process";
import { fileURLToPath } from "url";
import { dirname } from "path";
import { getCOU } from "../controllers/course_examcontroller.js";
import {
  getquestion,
  getquestions,
} from "../controllers/questionscontroller.js";
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const PYTHON = process.env.PYTHON_PATH || "python";
const PY_SCRIPTS_DIR = path.join(__dirname, "../python_scripts");

function runPy(script, payload) {
  return new Promise((resolve, reject) => {
    const py = spawn(PYTHON, [path.join(PY_SCRIPTS_DIR, script)], {
      stdio: ["pipe", "pipe", "pipe"],
    });

    let stdout = "";
    let stderr = "";

    py.stdout.on("data", (d) => {
      stdout += d.toString();
    });
    py.stderr.on("data", (d) => {
      stderr += d.toString();
      console.error("[PY STDERR]", d.toString());
    });

    py.on("close", (code) => {
      if (code !== 0) return reject({ code, stderr, stdout });
      try {
        resolve(JSON.parse(stdout));
      } catch (e) {
        reject({ code, stderr: `JSON parse error: ${e.message}`, stdout });
      }
    });

    if (payload) {
      py.stdin.write(JSON.stringify(payload));
    }
    py.stdin.end();
  });
}

const QUERouter = express.Router();

/** Import examinees: expects { filename, fileBase64 } */
QUERouter.post("/import", async (req, res) => {
  const { filename, fileBase64 } = req.body || {};
  if (!filename || !fileBase64)
    return res.status(400).json({ error: "filename and fileBase64 required" });

  try {
    const out = await runPy("import_questions.py", { filename, fileBase64 });
    res.json(out);
  } catch (err) {
    console.error("Import failed:", err);
    res
      .status(500)
      .json({ error: "Python script failed", details: err.stderr || err });
  }
});

/** Export examinees: returns { filename, fileBase64 } */
QUERouter.get("/export", async (_req, res) => {
  try {
    const out = await runPy("export_questions.py");
    res.json(out);
  } catch (err) {
    console.error("Export failed:", err);
    res
      .status(500)
      .json({ error: "Python script failed", details: err.stderr || err });
  }
});

QUERouter.get("/getall", getquestions);
QUERouter.get("/:getall", getquestion);
QUERouter.post("/addSTU", addSTU);
QUERouter.put("/upSTU/:id", upSTU);
QUERouter.delete("/delSTU/:id", delSTU);
QUERouter.post("/login", login);
QUERouter.get("/courses", getCOU);
QUERouter.get("/logout", logout);

export default QUERouter;
