#!/usr/bin/env python3
import sys, json, base64, tempfile, os, traceback
from dotenv import load_dotenv
import pandas as pd
import pymysql

# Load .env from backend folder
load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), '..', '.env'))

DB_HOST = os.getenv('DB_HOST', 'localhost')
DB_PORT = int(os.getenv('DB_PORT', 3306))
DB_USER = os.getenv('DB_USER', 'root')
DB_PASSWORD = os.getenv('DB_PASSWORD', '')
DB_NAME = os.getenv('DB_NAME', 'iclms')

def fail(msg, code=1):
    print(json.dumps({'status': 'error', 'message': msg}))
    sys.exit(code)

def main():
    try:
        payload = json.loads(sys.stdin.read() or "{}")
        filename = payload.get('filename', 'upload.xlsx')
        b64 = payload.get('fileBase64')
        if not b64:
            fail('fileBase64 missing')

        # If a data URL, strip the prefix
        if b64.startswith('data:') and ',' in b64:
            b64 = b64.split(',', 1)[1]

        # Write temp file
        data = base64.b64decode(b64)
        with tempfile.NamedTemporaryFile(delete=False, suffix=os.path.splitext(filename)[1] or '.xlsx') as tmp:
            tmp.write(data)
            tmp_path = tmp.name

        # Read excel
        df = pd.read_excel(tmp_path, engine='openpyxl')

        # Expected headers (case-sensitive here; adjust if needed)
        expected = ['id','coursename','course_program','exam_title','exam_duration','exam_Qs_limit']
        for c in expected:
            if c not in df.columns:
                df[c] = None

        # Build records
        records = []
        for _, row in df.iterrows():
            record = (
                None if pd.isna(row.get('ID')) else str(row.get('ID')),
                None if pd.isna(row.get('Course_Exam_Name')) else str(row.get('Course_Exam_Name')),
                None if pd.isna(row.get('Class_Department')) else str(row.get('Class_Department')),
                None if pd.isna(row.get('Exam_Title')) else str(row.get('Exam_Title')),
                None if pd.isna(row.get('Exam_Duration')) else str(row.get('Exam_Duration')),
                None if pd.isna(row.get('Exam_Qs_Limit')) else str(row.get('Exam_Qs_Limit')),
            )
            # skip if reg_no missing
            if record[0]:
                records.append(record)

        if not records:
            fail('No valid rows found (check Reg_no column)')

        # Insert/Upsert
        conn = pymysql.connect(host=DB_HOST, user=DB_USER, password=DB_PASSWORD,
                               db=DB_NAME, port=DB_PORT, autocommit=False, charset='utf8mb4')
        try:
            with conn.cursor() as cur:
                sql = """
                INSERT INTO course_exams_schedule_tbl
                (id,coursename,course_program,exam_title,exam_duration,exam_Qs_limit)
                VALUES (%s,%s,%s,%s,%s,%s)
                ON DUPLICATE KEY UPDATE
                  coursename=VALUES(coursename),
                  course_program=VALUES(course_program),
                  exam_title=VALUES(exam_title),
                  exam_duration=VALUES(exam_duration),
                  exam_Qs_limit=VALUES(exam_Qs_limit)
                """
                cur.executemany(sql, records)
            conn.commit()
        finally:
            conn.close()

        print(json.dumps({'status': 'success', 'inserted_or_updated': len(records)}))
        sys.exit(0)

    except Exception as e:
        traceback.print_exc(file=sys.stderr)
        fail(str(e))

    finally:
        try:
            if 'tmp_path' in locals() and os.path.exists(tmp_path):
                os.remove(tmp_path)
        except Exception:
            pass

if __name__ == '__main__':
    main()
