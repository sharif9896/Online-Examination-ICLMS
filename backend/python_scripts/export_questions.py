#!/usr/bin/env python3
import sys, json, base64, tempfile, os, traceback
from dotenv import load_dotenv
import pandas as pd
import pymysql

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
        conn = pymysql.connect(host=DB_HOST, user=DB_USER, password=DB_PASSWORD,
                               db=DB_NAME, port=DB_PORT, charset='utf8mb4')
        q = """
        SELECT
            id AS ID,
            course_name AS Course_Name,
            questions AS Questions,
            opt1 AS Option_1,
            opt2 AS Option_2,
            opt3 AS Option_3,
            opt4 AS Option_4,
            correct_answer AS Correct_Answer
        FROM questions_tbl
        """
        df = pd.read_sql(q, conn)
        with tempfile.NamedTemporaryFile(delete=False, suffix='.xlsx') as tmp:
            tmp_path = tmp.name
        df.to_excel(tmp_path, index=False, engine='openpyxl')

        with open(tmp_path, 'rb') as f:
            b64 = base64.b64encode(f.read()).decode('utf-8')

        print(json.dumps({'filename': 'questions_export.xlsx', 'fileBase64': b64}))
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
