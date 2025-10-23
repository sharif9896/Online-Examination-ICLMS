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
        expected = ['id','course_name','questions','opt1','opt2','opt3','opt4','correct_answer']
        for c in expected:
            if c not in df.columns:
                df[c] = None

        # Build records
        records = []
        for _, row in df.iterrows():
            record = (
                None if pd.isna(row.get('ID')) else str(row.get('ID')),
                None if pd.isna(row.get('Course_Name')) else str(row.get('Course_Name')),
                None if pd.isna(row.get('Questions')) else str(row.get('Questions')),
                None if pd.isna(row.get('Option_1')) else str(row.get('Option_1')),
                None if pd.isna(row.get('Option_2')) else str(row.get('Option_2')),
                None if pd.isna(row.get('Option_3')) else str(row.get('Option_3')),
                None if pd.isna(row.get('Option_4')) else str(row.get('Option_4')),
                None if pd.isna(row.get('Correct_Answer')) else str(row.get('Correct_Answer')),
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
                INSERT INTO questions_tbl
                (id,course_name,questions,opt1,opt2,opt3,opt4,correct_answer)
                VALUES (%s,%s,%s,%s,%s,%s,%s,%s)
                ON DUPLICATE KEY UPDATE
                  course_name=VALUES(course_name),
                  questions=VALUES(questions),
                  opt1=VALUES(opt1),
                  opt2=VALUES(opt2),
                  opt3=VALUES(opt3),
                  opt4=VALUES(opt4),
                  correct_answer=VALUES(correct_answer)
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
