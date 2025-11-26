-- Users table: match backend expectations (id, username, email, password_hash)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL
);

-- Posts table: include postID (auto increment), name, status, phoneNumber, locationCode
CREATE TABLE IF NOT EXISTS posts (
    postID INT AUTO_INCREMENT PRIMARY KEY,
    ownerID INT,
    name VARCHAR(100),
    status BOOLEAN,
    phoneNumber VARCHAR(50),
    locationCode VARCHAR(50),
    FOREIGN KEY (ownerID) REFERENCES users(id) ON DELETE SET NULL
);

-- Items table for additional item metadata
CREATE TABLE IF NOT EXISTS items (
    itemID INT AUTO_INCREMENT PRIMARY KEY,
    postID INT,
    description VARCHAR(200),
    category VARCHAR(200),
    quantity INT,
    FOREIGN KEY (postID) REFERENCES posts(postID) ON DELETE CASCADE
);

-- Messages table
CREATE TABLE IF NOT EXISTS messages (
    messageID INT AUTO_INCREMENT PRIMARY KEY,
    senderID INT NOT NULL,
    recipientID INT NOT NULL,
    content TEXT NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (senderID) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (recipientID) REFERENCES users(id) ON DELETE CASCADE
);

-- Seed some example users
INSERT INTO users (username, email, password_hash)
VALUES
('testuser', 'test@example.com', 'hashed_password_here'),
('bob', 'bob@example.com', 'hashed_password_here'),
('charlie', 'charlie@example.com', 'hashed_password_here')
ON DUPLICATE KEY UPDATE username=VALUES(username);

-- Seed posts (ensure columns match the INSERT)
INSERT INTO posts (postID, ownerID, name, status, phoneNumber, locationCode)
VALUES
(1, 1, 'Alice''s Phone', TRUE, '555-0001', 'LOC001'),
(2, 2, 'Bob''s Jacket', FALSE, '555-0002', 'LOC002'),
(3, 3, 'Charlie''s Keys', TRUE, '555-0003', 'LOC003')
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- Seed items linked to posts
INSERT INTO items (postID, description, category, quantity)
VALUES
(1, 'iPhone 12, black', 'Electronics', 1),
(2, 'Blue jacket size M', 'Clothing', 1),
(3, 'Set of keys with red keychain', 'Accessories', 1)
ON DUPLICATE KEY UPDATE description=VALUES(description);
