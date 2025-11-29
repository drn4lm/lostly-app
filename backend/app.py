from flask import Flask, jsonify, request
from flask_socketio import SocketIO, emit, join_room
import mysql.connector
from dotenv import load_dotenv
import os
from pathlib import Path
import time

env_path = Path(__file__).parent / ".env"
load_dotenv(dotenv_path=env_path)

app = Flask(__name__)
socketio = SocketIO(app, cors_allowed_origins="*")  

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

# Flask endpoints for post management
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
    required = ["postID", "ownerID", "name", "status", "postType", "description"]

    missing_items = [key for key in required if key not in data] #Get missing request data

    if missing_items:
        return jsonify({"error": f"Missing fields: {', '.join(missing_items)}"}), 400

    item_id = None
    location_id = None

    item = data["item"]
    item_required = ["description", "category", "quantity"]
    missing_item = [key for key in item_required if key not in item]

    if missing_item:
        return jsonify({"error": f"Missing item fields: {', '.join(missing_item)}"}), 400

    insert_item = """
        INSERT INTO items (description, category, quantity)
        VALUES (%s, %s, %s)
    """
    cursor.execute(insert_item, (item["description"], item["category"], item["quantity"]))
    item_id = cursor.lastrowid
    
    location = data["location"]
    location_required = ["description", "date", "time"]
    missing_loc = [key for key in location_required if key not in location]

    if missing_loc:
        return jsonify({"error": f"Missing location fields: {', '.join(missing_loc)}"}), 400

    insert_location = """
        INSERT INTO locations (description, date, time)
        VALUES (%s, %s, %s)
    """
    cursor.execute(insert_location, (location["description"], location["date"], location["time"]))
    location_id = cursor.lastrowid

    query = """
        INSERT INTO posts (postID, ownerID, name, status, postType, description, itemID, locationID)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
    """

    values = (data["postID"], data["ownerID"], data["name"], data["status"], data["postType"], data["description"], item_id, location_id)
    cursor.execute(query, values)
    con.commit()
    cursor.close()

    return jsonify({
        "message": "Post created successfully",
        "postID": data["postID"],
        "itemID": item_id,
        "location": location_id
    }), 200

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

def dict_from_cursor_row(cursor, row):
    if not row:
        return None
    columns = [desc[0] for desc in cursor.description]
    return dict(zip(columns, row))

def save_message(sender, recipient, content):
    cursor = con.cursor()
    cursor.execute(
        "INSERT INTO messages (senderID, recipientID, content) VALUES (%s,%s,%s)",
        (sender, recipient, content)
    )
    con.commit()

    msg_id = cursor.lastrowid
    cursor.execute("SELECT * FROM messages WHERE messageID=%s", (msg_id,))
    msg = dict_from_cursor_row(cursor, cursor.fetchone())
    cursor.close()
    return msg

@app.route('/updateStatus', methods=['UPDATE'])
def update_status():
    data = request.get_json()
    cursor = con.cursor()

    if "postID" not in data or "status" not in data:
        return jsonify({"error": "Missing fields: postID and status required"}), 400

    query = "UPDATE posts SET status=%s WHERE postID=%s"
    values = (data["status"], data["postID"])

    cursor.execute(query, values)
    con.commit()
    cursor.close()

    return jsonify({"message": f"Post {data['postID']} status updated to {data['status']}"}), 200

@app.route('/getHistory', methods=['GET'])
def get_history():
    u1 = request.args.get("user1")
    u2 = request.args.get("user2")

    if not u1 or not u2:
        return jsonify({"error": "Missing user1 or user2"}), 400

    cursor = con.cursor()
    cursor.execute("""
        SELECT messageID, senderID, recipientID, content, timestamp 
        FROM messages
        WHERE (senderID=%s AND recipientID=%s)
           OR (senderID=%s AND recipientID=%s)
        ORDER BY timestamp ASC
    """, (u1, u2, u2, u1))

    rows = cursor.fetchall()
    cols = [d[0] for d in cursor.description]
    cursor.close()

    return jsonify([dict(zip(cols, r)) for r in rows]), 200
    
@app.route('/getUserConversations', methods=['GET'])
def get_user_conversations():
    user_id = request.args.get("userID")
    if not user_id:
        return jsonify({"error": "Missing userID"}), 400

    cursor = con.cursor()
    cursor.execute("""
        SELECT
            LEAST(senderID, recipientID) AS userA,
            GREATEST(senderID, recipientID) AS userB,
            MAX(messageID) AS lastMessageID
        FROM messages
        WHERE senderID=%s OR recipientID=%s
        GROUP BY userA, userB
        ORDER BY lastMessageID DESC
    """, (user_id, user_id))

    pairs = cursor.fetchall()

    conversations = []
    for uA, uB, last_msg_id in pairs:
        other = uB if str(uA) == str(user_id) else uA

        # Last message
        cursor.execute("SELECT * FROM messages WHERE messageID=%s", (last_msg_id,))
        last_msg = dict_from_cursor_row(cursor, cursor.fetchone())

        # User info
        cursor.execute("SELECT UCID AS userID, name, email FROM users WHERE UCID=%s", (other,))
        user_info = dict_from_cursor_row(cursor, cursor.fetchone()) or {"userID": other}

        conversations.append({
            "conversationWith": other,
            "userInfo": user_info,
            "lastMessage": last_msg
        })

    cursor.close()
    return jsonify(conversations), 200

@app.route('/replyTo', methods=['POST'])
def reply_to():
    data = request.get_json()
    post_id = data.get("postID")
    client_id = data.get("clientID")

    if not post_id or not client_id:
        return jsonify({"error": "postID and clientID required"}), 400

    cursor = con.cursor()
    cursor.execute("SELECT ownerID FROM posts WHERE postID=%s", (post_id,))
    row = cursor.fetchone()

    if not row:
        cursor.close()
        return jsonify({"error": "Post not found"}), 404

    owner_id = row[0]

    cursor.execute("""
        SELECT *
        FROM messages
        WHERE (senderID=%s AND recipientID=%s)
           OR (senderID=%s AND recipientID=%s)
        ORDER BY timestamp ASC
    """, (client_id, owner_id, owner_id, client_id))

    rows = cursor.fetchall()
    cols = [d[0] for d in cursor.description]
    msgs = [dict(zip(cols, r)) for r in rows]


    # Owner info
    cursor.execute("SELECT UCID AS userID, name, email FROM users WHERE UCID=%s", (owner_id,))
    owner_info = dict_from_cursor_row(cursor, cursor.fetchone())

    cursor.close()

    return jsonify({
        "ownerID": owner_id,
        "ownerInfo": owner_info,
        "messages": msgs
    }), 200

@app.route('/sendMessage', methods=['POST'])
def send_message_http():
    data = request.get_json()
    sender = data.get("senderID")
    recipient = data.get("recipientID")
    content = (data.get("content") or "").strip()

    if not sender or not recipient or not content:
        return jsonify({"error": "senderID, recipientID, content required"}), 400

    msg = save_message(sender, recipient, content)

    socketio.emit("new_message", msg, room=f"user:{recipient}")
    socketio.emit("new_message", msg, room=f"user:{sender}")

    return jsonify(msg), 200

# SocketIO endpoints for message handling

@socketio.on('connect')
def on_connect(auth):
    user_id = None
    if auth and isinstance(auth, dict):
        user_id = auth.get("userID")
    if not user_id:
        user_id = request.args.get("userID")

    if user_id:
        join_room(f"user:{user_id}")
        emit("joined", {"room": f"user:{user_id}"})

    emit("connected", {"ok": True})


@socketio.on('send_message')
def on_ws_message(data):
    sender = data.get("senderID")
    recipient = data.get("recipientID")
    content = (data.get("content") or "").strip()

    if not sender or not recipient or not content:
        return emit("error", {"message": "Missing fields"})

    msg = save_message(sender, recipient, content)

    emit("new_message", msg, room=f"user:{recipient}")
    emit("new_message", msg, room=f"user:{sender}")


if __name__ == "__main__":
    socketio.run(app, host="0.0.0.0", port=5000, debug=True)