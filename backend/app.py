from flask import Flask, jsonify, request
import mysql.connector
from dotenv import load_dotenv
import os
from pathlib import Path
import time

env_path = Path(__file__).parent / ".env"
load_dotenv(dotenv_path=env_path)

app=Flask(__name__)

max_retries = 5
for i in range(max_retries):
    try:
        con = mysql.connector.connect(
            host=os.getenv('DB_HOST'),
            port=int(os.getenv('DB_PORT') or '3306'),
            user=os.getenv('MYSQL_USER'),
            password=os.getenv('MYSQL_PASSWORD'),
            database=os.getenv('MYSQL_DATABASE')
        )
        print("Connected to MySQL!")
        break
    except mysql.connector.Error as e:
        print(f"MySQL not ready yet ({i+1}/{max_retries})... retrying in 3s")
        time.sleep(3)
else:
    raise Exception("Could not connect to MySQL after several attempts")


@app.route('/getTable', methods=['GET'])
def get_tables():
    cursor = con.cursor()
    cursor.execute("SHOW TABLES;")
    tables = cursor.fetchall()
    cursor.close()
    table_names = [table[0] for table in tables]
    return jsonify({"tables":table_names}),200

@app.route('/getAllPosts', methods=['GET'])
def get_all_posts():
    cursor = con.cursor()
    cursor.execute("SELECT * FROM posts;")
    posts = cursor.fetchall()

    columns = [desc[0] for desc in cursor.description]
    results = [dict(zip(columns, row)) for row in posts]    
    cursor.close()
    return jsonify(results), 200

@app.route('/makePost', methods=['POST'])
def post_items():
    data = request.get_json()
    cursor = con.cursor()
    required = ["postID", "name", "status", "phoneNumber", "locationCode"]

    missing_items = [key for key in required if key not in data] #Get missing request data

    if missing_items:
        return jsonify({"error": f"Missing fields: {', '.join(missing_items)}"}), 400
    
    query = """
        INSERT INTO posts (postID, name, status, phoneNumber, locationCode)
        VALUES (%s, %s, %s, %s, %s)
    """

    values = (data["postID"], data["name"], data["status"], data["phoneNumber"], data["locationCode"] )

    cursor.execute(query, values)
    con.commit()
    cursor.close()

    return jsonify({"message": "Item inserted successfully"}), 200

@app.route('/deletePost', methods=['DELETE'])
def delete_items():
    data = request.get_json()
    cursor = con.cursor()
    
    if "postID" not in data:
        return jsonify({"error": "Missing field: postID"}), 400
    
    query = "DELETE FROM posts WHERE postID = %s"
    values = (data["postID"],)

    cursor.execute(query, values)
    con.commit()
    cursor.close()

    return jsonify({"message": f"Item with postID {data['postID']} deleted successfully"}), 200

if __name__ == "__main__":
    print("connecting to DB...")
    app.run(debug=True)