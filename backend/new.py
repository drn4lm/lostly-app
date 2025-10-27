from flask import Flask, jsonify
import mysql.connector
from dotenv import load_dotenv
import os

load_dotenv()

app=Flask(__name__)

# con=mysql.connector.connect(
#     host='localhost',
#     user='root',
#     password='samplepassword',
#     database='mydatabase'
# )

con = mysql.connector.connect(
    host=os.getenv('DB_HOST', 'localhost'),
    user=os.getenv('DB_USER', 'root'),
    password=os.getenv('DB_PASSWORD'),
    database=os.getenv('DB_NAME') 
)

@app.route('/getTable', methods=['GET'])
def get_tables():
    cursor = con.cursor()
    cursor.execute("SHOW TABLES;")
    tables = cursor.fetchall()
    cursor.close()
    con.close()
    table_names = [table[0] for table in tables]
    return jsonify({"tables":table_names}),200

if __name__ == "__main__":
    print("connecting to DB...")
    app.run(debug=True)