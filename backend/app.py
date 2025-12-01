from flask import Flask, jsonify, request, send_from_directory
from flask_socketio import SocketIO, emit, join_room
import mysql.connector
from dotenv import load_dotenv
import os
from pathlib import Path
import time
import uuid
from werkzeug.security import generate_password_hash, check_password_hash
from werkzeug.utils import secure_filename
from flask_login import LoginManager, login_user, logout_user, login_required, UserMixin, current_user
from flask_cors import CORS

env_path = Path(__file__).parent / ".env"
load_dotenv(dotenv_path=env_path)

app = Flask(__name__)
app.secret_key = os.getenv('SECRET_KEY', 'dev-secret-key-change-in-production')

# configure upload folder
UPLOAD_FOLDER = Path(__file__).parent / 'images'
UPLOAD_FOLDER.mkdir(exist_ok=True)
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}
app.config['UPLOAD_FOLDER'] = str(UPLOAD_FOLDER)
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size

default_frontends = os.getenv('FRONTEND_URLS', 'http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173')
FRONTEND_ORIGINS = [u.strip() for u in default_frontends.split(',') if u.strip()]

# configure CORS and SocketIO to accept requests from the frontend origins
CORS(app, supports_credentials=True, resources={r"/*": {"origins": FRONTEND_ORIGINS, "allow_headers": ["Content-Type", "Authorization"]}})
socketio = SocketIO(app, cors_allowed_origins=FRONTEND_ORIGINS)

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def get_connection():
    """Get a valid database connection, reconnecting if necessary"""
    try:
        con = mysql.connector.connect(
            host=os.getenv('DB_HOST'),
            port=int(os.getenv('DB_PORT') or '3306'),
            user=os.getenv('MYSQL_USER'),
            password=os.getenv('MYSQL_PASSWORD'),
            database=os.getenv('MYSQL_DATABASE')
        )
        return con
    except mysql.connector.Error as e:
        print(f"Database connection error: {e}")
        raise

# Initialize connection on startup
max_retries = 5
for i in range(max_retries):
    try:
        con = get_connection()
        print("Connected to MySQL!")
        break
    except mysql.connector.Error as e:
        print(f"MySQL not ready yet ({i+1}/{max_retries})... retrying in 3s")
        time.sleep(3)
else:
    raise Exception("Could not connect to MySQL after several attempts")

login_manager = LoginManager()
login_manager.init_app(app)
login_manager.login_view = 'login'

app.config['SESSION_COOKIE_SAMESITE'] = os.getenv('SESSION_SAMESITE', 'Lax')
app.config['SESSION_COOKIE_SECURE'] = os.getenv('SESSION_COOKIE_SECURE', 'False').lower() in ('1', 'true', 'yes')

class User(UserMixin):
    def __init__(self, id, username, email, password_hash):
        self.id = id
        self.username = username
        self.email = email
        self.password_hash = password_hash

@login_manager.user_loader
def load_user(user_id):
    cursor = con.cursor(dictionary=True)
    cursor.execute("SELECT * FROM users WHERE id=%s", (user_id,))
    user = cursor.fetchone()
    cursor.close()
    if user:
        return User(user['id'], user['username'], user['email'], user['password_hash'])
    return None

@app.after_request
def add_cors_headers(response):
    origin = request.headers.get('Origin')
    if origin and origin in FRONTEND_ORIGINS:
        response.headers['Access-Control-Allow-Origin'] = origin
    # allow common headers and credentials
    response.headers['Access-Control-Allow-Credentials'] = 'true'
    response.headers['Access-Control-Allow-Headers'] = 'Content-Type,Authorization'
    response.headers['Access-Control-Allow-Methods'] = 'GET,POST,PUT,DELETE,OPTIONS'
    return response


@app.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    required = ['username', 'email', 'password']
    missing = [field for field in required if field not in data]
    if missing:
        return jsonify({"error": f"Missing fields: {', '.join(missing)}"}), 400

    cursor = con.cursor(dictionary=True)
    cursor.execute("SELECT * FROM users WHERE username=%s OR email=%s", (data['username'], data['email']))
    if cursor.fetchone():
        cursor.close()
        return jsonify({"error": "Username or email already exists"}), 400

    hashed = generate_password_hash(data['password'])
    cursor.execute(
        "INSERT INTO users (username, email, password_hash) VALUES (%s, %s, %s)",
        (data['username'], data['email'], hashed)
    )
    con.commit()
    cursor.close()
    return jsonify({"message": "User registered successfully"}), 201

@app.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    cursor = con.cursor(dictionary=True)
    cursor.execute("SELECT * FROM users WHERE email=%s", (data.get('email'),))
    user = cursor.fetchone()
    cursor.close()

    if not user or not check_password_hash(user['password_hash'], data.get('password')):
        return jsonify({"error": "Invalid credentials"}), 401

    user_obj = User(user['id'], user['username'], user['email'], user['password_hash'])
    login_user(user_obj)

    return jsonify({
        "message": f"Logged in as {user['username']}",
        "user": {"id": user['id'], "username": user['username'], "email": user['email']}
    }), 200

@app.route('/logout', methods=['POST'])
@login_required
def logout():
    logout_user()
    return jsonify({"message": "Logged out"}), 200

@app.route('/upload', methods=['POST'])
@login_required
def upload_file():
    """Upload an image file and return the URL"""
    try:
        if 'file' not in request.files:
            return jsonify({"error": "No file part"}), 400
        
        file = request.files['file']
        
        if file.filename == '':
            return jsonify({"error": "No selected file"}), 400
        
        if file and allowed_file(file.filename):

            ext = file.filename.rsplit('.', 1)[1].lower()
            filename = f"{uuid.uuid4()}.{ext}"
            filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
            
            # Save file
            file.save(filepath)
            
            # Return URL path
            image_url = f"/images/{filename}"
            return jsonify({"image_url": image_url}), 200
        
        return jsonify({"error": "File type not allowed"}), 400
    except Exception as e:
        print(f"Error uploading file: {e}")
        return jsonify({"error": str(e)}), 500

@app.route('/images/<filename>')
def serve_image(filename):
    """Serve uploaded images"""
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

@app.route('/getTable', methods=['GET'])
def get_tables():
    try:
        connection = get_connection()
        cursor = connection.cursor()
        cursor.execute("SHOW TABLES;")
        tables = cursor.fetchall()
        cursor.close()
        table_names = [table[0] for table in tables]
        return jsonify({"tables":table_names}),200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/getAllPosts', methods=['GET'])
def get_all_posts():
    try:
        connection = get_connection()
        cursor = connection.cursor(dictionary=True)
        
        # join posts with items and locations to get all related data
        cursor.execute("""
            SELECT 
                p.postID,
                p.ownerID,
                p.name,
                p.status,
                p.postType,
                p.description,
                i.itemID,
                i.description AS item_description,
                i.category AS item_category,
                i.quantity AS item_quantity,
                i.image_url AS item_image_url,
                l.locationID,
                l.description AS location_description,
                l.date AS location_date,
                l.time AS location_time
            FROM posts p
            LEFT JOIN items i ON p.itemID = i.itemID
            LEFT JOIN locations l ON p.locationID = l.locationID
            ORDER BY p.postID DESC
        """)
        
        results = cursor.fetchall()
        cursor.close()
        return jsonify(results), 200
    except Exception as e:
        print("error", e)
        return jsonify({"error": str(e)}), 500

@app.route('/makePost', methods=['POST'])
@login_required
def post_items():
    try:
        data = request.get_json()
        conn = get_connection()
        cursor = conn.cursor()

        required = ["status", "postType", "description"]
        missing_items = [key for key in required if key not in data]
        if missing_items:
            cursor.close()
            return jsonify({"error": f"Missing fields: {', '.join(missing_items)}"}), 400

        owner_id = current_user.id
        name = current_user.username

        # ITEM
        item = data.get("item", {})
        item_required = ["description", "category", "quantity"]
        missing_item = [key for key in item_required if key not in item]
        if missing_item:
            cursor.close()
            return jsonify({"error": f"Missing item fields: {', '.join(missing_item)}"}), 400

        image_url = item.get("image_url")

        cursor.execute(
            "INSERT INTO items (description, category, quantity, image_url) VALUES (%s, %s, %s, %s)",
            (item["description"], item["category"], item["quantity"], image_url)
        )
        item_id = cursor.lastrowid

        # LOCATION
        location = data.get("location", {})
        location_required = ["description", "date", "time"]
        missing_loc = [key for key in location_required if key not in location]
        if missing_loc:
            cursor.close()
            return jsonify({"error": f"Missing location fields: {', '.join(missing_loc)}"}), 400

        cursor.execute(
            "INSERT INTO locations (description, date, time) VALUES (%s, %s, %s)",
            (location["description"], location["date"], location["time"])
        )
        location_id = cursor.lastrowid

        # INSERT POST
        query = """
            INSERT INTO posts (ownerID, name, status, postType, description, itemID, locationID)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
        """

        values = (
            owner_id,
            name,
            data["status"],
            data["postType"],
            data["description"],
            item_id,
            location_id
        )

        cursor.execute(query, values)
        conn.commit()

        post_id = cursor.lastrowid
        cursor.close()

        return jsonify({
            "message": "Post created successfully",
            "postID": post_id,
            "itemID": item_id,
            "locationID": location_id,
            "userID": owner_id,
            "username": name
        }), 200
    except Exception as e:
        print(f"Error in makePost: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

@app.route('/updatePost', methods=['PUT'])
@login_required
def update_post():
    try:
        data = request.get_json()
        conn = get_connection()
        cursor = conn.cursor(dictionary=True)

        post_id = data.get("postID")
        if not post_id:
            cursor.close()
            return jsonify({"error": "Missing field: postID"}), 400

        # Verify the post exists and belongs to the current user
        cursor.execute("SELECT * FROM posts WHERE postID = %s", (post_id,))
        existing_post = cursor.fetchone()
        
        if not existing_post:
            cursor.close()
            return jsonify({"error": "Post not found"}), 404
        
        if existing_post['ownerID'] != current_user.id:
            cursor.close()
            return jsonify({"error": "Unauthorized: You can only update your own posts"}), 403

        # Update POST table fields if provided
        post_updates = {}
        if "status" in data:
            post_updates["status"] = data["status"]
        if "postType" in data:
            post_updates["postType"] = data["postType"]
        if "description" in data:
            post_updates["description"] = data["description"]

        if post_updates:
            set_clause = ", ".join([f"{key} = %s" for key in post_updates.keys()])
            values = list(post_updates.values()) + [post_id]
            cursor.execute(f"UPDATE posts SET {set_clause} WHERE postID = %s", values)

        # Update ITEM table fields if provided
        item_data = data.get("item", {})
        if item_data and existing_post['itemID']:
            item_updates = {}
            if "description" in item_data:
                item_updates["description"] = item_data["description"]
            if "category" in item_data:
                item_updates["category"] = item_data["category"]
            if "quantity" in item_data:
                item_updates["quantity"] = item_data["quantity"]

            if item_updates:
                set_clause = ", ".join([f"{key} = %s" for key in item_updates.keys()])
                values = list(item_updates.values()) + [existing_post['itemID']]
                cursor.execute(f"UPDATE items SET {set_clause} WHERE itemID = %s", values)

        # Update LOCATION table fields if provided
        location_data = data.get("location", {})
        if location_data and existing_post['locationID']:
            location_updates = {}
            if "description" in location_data:
                location_updates["description"] = location_data["description"]
            if "date" in location_data:
                location_updates["date"] = location_data["date"]
            if "time" in location_data:
                location_updates["time"] = location_data["time"]

            if location_updates:
                set_clause = ", ".join([f"{key} = %s" for key in location_updates.keys()])
                values = list(location_updates.values()) + [existing_post['locationID']]
                cursor.execute(f"UPDATE locations SET {set_clause} WHERE locationID = %s", values)

        conn.commit()
        cursor.close()

        return jsonify({"message": "Post updated successfully", "postID": post_id}), 200
    except Exception as e:
        print(f"Error in updatePost: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500


@app.route('/deletePost', methods=['DELETE'])
@login_required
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

@app.route('/getHistory', methods=['GET'])
def get_history():
    u1 = request.args.get("user1")
    u2 = request.args.get("user2")

    if not u1 or not u2:
        return jsonify({"error": "Missing user1 or user2"}), 400

    try:
        conn = get_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("""
            SELECT messageID, senderID, recipientID, content, timestamp 
            FROM messages
            WHERE (senderID=%s AND recipientID=%s)
               OR (senderID=%s AND recipientID=%s)
            ORDER BY timestamp ASC
        """, (u1, u2, u2, u1))

        rows = cursor.fetchall()
        cursor.close()

        return jsonify(rows), 200
    except Exception as e:
        print(f"Error in getHistory: {e}")
        return jsonify({"error": str(e)}), 500
    
@app.route('/getUserConversations', methods=['GET'])
def get_user_conversations():
    user_id = request.args.get("userID")
    if not user_id:
        return jsonify({"error": "Missing userID"}), 400

    try:
        conn = get_connection()
        cursor = conn.cursor(dictionary=True)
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
        for row in pairs:
            uA = row.get('userA')
            uB = row.get('userB')
            last_msg_id = row.get('lastMessageID')
            other = uB if str(uA) == str(user_id) else uA

            # Last message
            cur2 = conn.cursor(dictionary=True)
            cur2.execute("SELECT * FROM messages WHERE messageID=%s", (last_msg_id,))
            last_msg = cur2.fetchone()
            cur2.close()

            cur3 = conn.cursor(dictionary=True)
            cur3.execute("SELECT id AS userID, username AS name, email FROM users WHERE id=%s", (other,))
            user_info = cur3.fetchone() or {"userID": other}
            cur3.close()

            conversations.append({
                "conversationWith": other,
                "userInfo": user_info,
                "lastMessage": last_msg
            })

        cursor.close()
        return jsonify(conversations), 200
    except Exception as e:
        import traceback
        tb = traceback.format_exc()
        print(tb)
        return jsonify({"error": str(e), "trace": tb}), 500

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
    cursor.execute("SELECT id AS userID, username AS name, email FROM users WHERE id=%s", (owner_id,))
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

    print(f"Socket connected - user_id: {user_id}, auth: {auth}")
    
    if user_id:
        room_name = f"user:{user_id}"
        join_room(room_name)
        print(f"User {user_id} joined room: {room_name}")
        emit("joined", {"room": room_name})
    else:
        print("WARNING: Socket connected but no user_id provided")

    emit("connected", {"ok": True})


@socketio.on('send_message')
def on_ws_message(data):
    sender = data.get("senderID")
    recipient = data.get("recipientID")
    content = (data.get("content") or "").strip()

    print(f"send_message received - sender: {sender}, recipient: {recipient}, content: {content}")

    if not sender or not recipient or not content:
        print("ERROR: Missing fields in send_message")
        return emit("error", {"message": "Missing fields"})

    msg = save_message(sender, recipient, content)
    print(f"Message saved with ID: {msg.get('messageID')}")

    # Convert timestamp to string
    if 'timestamp' in msg and msg['timestamp']:
        msg['timestamp'] = msg['timestamp'].strftime('%Y-%m-%d %H:%M:%S')

    # Use socketio.emit with to= to broadcast to all clients in the room
    recipient_room = f"user:{recipient}"
    sender_room = f"user:{sender}"
    
    print(f"Emitting to rooms: {recipient_room} and {sender_room}")
    socketio.emit("new_message", msg, to=recipient_room)
    socketio.emit("new_message", msg, to=sender_room)
    print(f"Message emitted successfully")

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
    socketio.run(app, host="0.0.0.0", port=5000, debug=True)