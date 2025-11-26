from flask import Flask, jsonify, request
import mysql.connector
from dotenv import load_dotenv
import os
from pathlib import Path
import time
from werkzeug.security import generate_password_hash, check_password_hash
from flask_login import LoginManager, login_user, logout_user, login_required, UserMixin, current_user
from flask_cors import CORS

env_path = Path(__file__).parent / ".env"
load_dotenv(dotenv_path=env_path)

app=Flask(__name__)
app.secret_key = os.getenv('SECRET_KEY', 'dev-secret-key-change-in-production')
CORS(app, supports_credentials=True, resources={r"/*": {"origins": "*", "allow_headers": ["Content-Type", "Authorization"]}})

def get_connection():
    """Get a valid database connection, reconnecting if necessary"""
    try:
        con = mysql.connector.connect(
            host=os.getenv('DB_HOST'),
            port=int(os.getenv('DB_PORT')),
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

# Configure session to work with CORS
app.config['SESSION_COOKIE_SAMESITE'] = 'Lax'
app.config['SESSION_COOKIE_SECURE'] = False  # Set to True if using HTTPS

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
    return jsonify({"message": f"Logged in as {user['username']}"}), 200

@app.route('/logout', methods=['POST'])
@login_required
def logout():
    logout_user()
    return jsonify({"message": "Logged out"}), 200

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
        cursor = connection.cursor()
        cursor.execute("SELECT * FROM posts;")
        posts = cursor.fetchall()

        columns = [desc[0] for desc in cursor.description]
        results = [dict(zip(columns, row)) for row in posts]    
        cursor.close()
        return jsonify(results), 200
    except Exception as e:
        print("error", e)
        return jsonify({"error": str(e)}), 500

@app.route('/makePost', methods=['POST'])
def post_items():
    try:
        data = request.get_json()
        connection = get_connection()
        cursor = connection.cursor()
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
        connection.commit()
        cursor.close()

        return jsonify({"message": "Item inserted successfully"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    print("connecting to DB...")
    app.run(debug=True)