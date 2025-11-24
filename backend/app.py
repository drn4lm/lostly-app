from flask import Flask, jsonify, request
from flask_socketio import SocketIO, emit, join_room, leave_room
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
    required = ["postID", "ownerID", "name", "status", "type", "locationCode"]

    missing_items = [key for key in required if key not in data] #Get missing request data

    if missing_items:
        return jsonify({"error": f"Missing fields: {', '.join(missing_items)}"}), 400
    
    query = """
        INSERT INTO posts (postID, ownerID, name, status, type, locationCode)
        VALUES (%s, %s, %s, %s, %s)
    """

    values = (data["postID"], data["name"], data["status"], data["type"], data["locationCode"] )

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

@app.route('/getHistory', methods=['GET'])
def get_history():
    user1 = request.args.get('user1')
    user2 = request.args.get('user2')
    
    if not user1 or not user2:
        return jsonify({"error": "Missing user1 or user2 parameter"}), 400
    
    cursor = con.cursor()
    query = """
        SELECT messageID, senderID, recepientID, content, timestamp
        FROM messages 
        WHERE (senderID = %s AND recepientID = %s) 
           OR (senderID = %s AND recepientID = %s)
        ORDER BY timestamp ASC
    """
    cursor.execute(query, (user1, user2, user2, user1))
    messages = cursor.fetchall()
    
    columns = [desc[0] for desc in cursor.description]
    results = [dict(zip(columns, row)) for row in messages]
    cursor.close()
    
    return jsonify(results), 200
    
@app.route('/getUserConversations', methods=['GET'])
def get_user_conversations():
    user_id = request.args.get('userID')
    if not user_id:
        return jsonify({"error": "Missing userID"}), 400

    cursor = con.cursor()
    query = """
        SELECT
            LEAST(senderID, recepientID) AS userA,
            GREATEST(senderID, recepientID) AS userB,
            MAX(messageID) AS lastMessageID
        FROM messages
        WHERE senderID = %s OR recepientID = %s
        GROUP BY userA, userB
        ORDER BY lastMessageID DESC
    """
    cursor.execute(query, (user_id, user_id))
    pairs = cursor.fetchall()

    conversations = []
    for userA, userB, lastMessageID in pairs:
        cursor.execute("""
            SELECT messageID, senderID, recepientID, content, timestamp
            FROM messages
            WHERE messageID = %s
        """, (lastMessageID,))
        row = cursor.fetchone()
        last_msg = dict_from_cursor_row(cursor, row)
        other_id = userB if str(userA) == str(user_id) else userA
        cursor.execute("SELECT userID, name, avatarUrl FROM users WHERE userID = %s", (other_id,))
        user_row = cursor.fetchone()
        user_info = dict_from_cursor_row(cursor, user_row) if user_row else {"userID": other_id}

        conversations.append({
            "conversationWith": other_id,
            "userInfo": user_info,
            "lastMessage": last_msg
        })

    cursor.close()
    return jsonify(conversations), 200

@app.route('/replyTo', methods=['POST'])
def reply_to():
    data = request.get_json() or {}
    post_id = data.get("postID")
    buyer_id = data.get("clientID")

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
        SELECT messageID, senderID, recepientID, content, timestamp
        FROM messages
        WHERE (senderID=%s AND recepientID=%s)
           OR (senderID=%s AND recepientID=%s)
        ORDER BY timestamp ASC
    """, (buyer_id, owner_id, owner_id, buyer_id))
    msgs = cursor.fetchall()
    cols = [d[0] for d in cursor.description] if cursor.description else []
    messages = [dict(zip(cols, r)) for r in msgs]

    cursor.execute("SELECT userID, name, email, phoneNumber, avatarUrl FROM users WHERE userID=%s", (owner_id,))
    owner_info = cursor.fetchone()
    owner_info = dict_from_cursor_row(cursor, owner_info) if owner_info else {"userID": owner_id}

    cursor.close()

    return jsonify({
        "ownerID": owner_id,
        "ownerInfo": owner_info,
        "messages": messages
    }), 200

@app.route('/sendMessage', methods=['POST'])
def send_message_http():
    data = request.get_json() or {}
    sender = data.get('senderID')
    recipient = data.get('recepientID')
    content = (data.get('content') or '').strip()
    if not sender or not recipient or not content:
        return jsonify({'error': 'senderID, recepientID, content required'}), 400

    try:
        cursor = con.cursor()
        cursor.execute(
            "INSERT INTO messages (senderID, recepientID, content) VALUES (%s,%s,%s)",
            (sender, recipient, content),
        )
        con.commit()
        mid = cursor.lastrowid
        cursor.execute(
            "SELECT messageID, senderID, recepientID, content, timestamp FROM messages WHERE messageID=%s",
            (mid,),
        )
        row = cursor.fetchone()
        msg = dict_from_cursor_row(cursor, row)
        cursor.close()
    except Exception as e:
        return jsonify({"error": str(e)}), 500

    try:
        socketio.emit('private_message', msg, room=f"user:{recipient}")
        socketio.emit('private_message', msg, room=f"user:{sender}")
    except Exception:
        pass

    return jsonify(msg), 200


# SocketIO endpoints for message handling
@socketio.on('connect')
def on_connect(auth):
    user_id = None
    if auth and isinstance(auth, dict):
        user_id = auth.get('userID')
    if not user_id:
        user_id = request.args.get('userID')
    if user_id:
        room = f"user:{user_id}"
        join_room(room)
        emit('joined', {'room': room})
    emit('connected', {'ok': True})

@socketio.on('join')
def on_join(data):
    room = data.get('room')
    if room:
        join_room(room)
        emit('joined', {'room': room})

@socketio.on('leave')
def on_leave(data):
    room = data.get('room')
    if room:
        leave_room(room)
        emit('left', {'room': room})

@socketio.on('private_message')
def on_private_message(data):
    sender = data.get('senderID')
    recipient = data.get('recepientID')
    content = (data.get('content') or '').strip()
    if not sender or not recipient or not content:
        return emit('error', {'message': 'senderID, recepientID, content required'})

    try:
        cursor = con.cursor()
        cursor.execute(
            "INSERT INTO messages (senderID, recepientID, content) VALUES (%s,%s,%s)",
            (sender, recipient, content),
        )
        con.commit()
        mid = cursor.lastrowid
        cursor.execute(
            "SELECT messageID, senderID, recepientID, content, timestamp FROM messages WHERE messageID=%s",
            (mid,),
        )
        row = cursor.fetchone()
        msg = dict_from_cursor_row(cursor, row)
        cursor.close()
    except Exception as e:
        msg = {'senderID': sender, 'recepientID': recipient, 'content': content, 'error': str(e)}

    emit('private_message', msg, room=f"user:{recipient}")
    emit('private_message', msg, room=f"user:{sender}")

if __name__ == "__main__":
    print("Connecting to DB...")
    socketio.run(app, host="0.0.0.0", port=5000, debug=True)  