import React, { useState } from "react";
import { BACKEND_URL } from "../../utils/util";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import CourseTable from "./CourseTable";
import QuestionsTable from "./QuestionsTable";

export default function QuestionsImportExport() {
  const [fileName, setFileName] = useState("");
  const [message, setMessage] = useState("");
  //   const apiBase = "http://localhost:3000";

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const base64 = String(ev.target.result).split(",")[1]; // strip data URL header
        setMessage("Importing...");
        const resp = await fetch(`${BACKEND_URL}api/question/import`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ filename: file.name, fileBase64: base64 }),
        });
        const json = await resp.json();
        if (!resp.ok)
          throw new Error(json.details || json.error || "Import failed");
        setMessage(`Success: ${json.inserted_or_updated} rows processed`);
        toast.success("Imported Successfully..");
      } catch (err) {
        setMessage("Error: " + err.message);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleExport = async () => {
    try {
      setMessage("Exporting...");
      const resp = await fetch(`${BACKEND_URL}api/question/export`);
      const json = await resp.json();
      if (!resp.ok)
        throw new Error(json.details || json.error || "Export failed");

      const byteChars = atob(json.fileBase64);
      const bytes = new Uint8Array([...byteChars].map((c) => c.charCodeAt(0)));
      const blob = new Blob([bytes], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = json.filename || "courses_export.xlsx";
      a.click();
      URL.revokeObjectURL(url);
      setMessage("Exported: " + (json.filename || "courses_export.xlsx"));
      toast.success("Exported Successfully");
    } catch (err) {
      setMessage("Error: " + err.message);
    }
  };

  return (
    <>
      <div style={{ padding: 24, fontFamily: "sans-serif" }}>
        <h2>Questions Excel Import / Export</h2>
        <div className="flex justify-between items-center mb-1">
          <p className="text-gray-400">
            <b>Expected Excel headers:</b> ID, Course_name, Questions, Option_1,
            Option_2, Option_3, Option_4 <br /> Correct_Answer
          </p>
          <div>{message}</div>
        </div>
        <div className="flex gap-10 items-center">
          <div style={{ margin: "12px 0" }}>
            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFile}
              className="w-[680px] py-2 rounded px-1 cursor-pointer border"
            />
            <div>{fileName}</div>
          </div>

          <button
            onClick={handleExport}
            style={{ padding: "8px 14px" }}
            className="bg-green-600 text-gray-50 cursor-pointer hover:bg-green-700 rounded"
          >
            Export Questions to Excel
          </button>
        </div>
        <div className="flex justify-center items-center text-gray-700 gap-2 flex-wrap mb-2">
          <hr className="border-none w-20 sm:w-36 h-[1px] bg-gray-500 " />
          or <hr className="border-none w-20 sm:w-36 h-[1px] bg-gray-500 " />
        </div>
        <center>
          <Link
            to="StudentsEntry"
            className="py-2 px-2 cursor-pointer w-fit bg-amber-900 hover:bg-amber-950 text-white rounded"
          >
            Click to Add Individually
          </Link>
        </center>
      </div>
      <QuestionsTable />
    </>
  );
}
