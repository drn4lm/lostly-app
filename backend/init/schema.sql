CREATE DATABASE IF NOT EXISTS sampledb;
USE sampledb;

CREATE TABLE IF NOT EXISTS users (
    UCID INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    email VARCHAR(150),
    password VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS items (
    itemID INT AUTO_INCREMENT PRIMARY KEY,
    description VARCHAR(200),
    category VARCHAR(200),
    quantity INT
);

CREATE TABLE IF NOT EXISTS locations (
    locationID INT AUTO_INCREMENT PRIMARY KEY,
    description VARCHAR(200),
    date VARCHAR(50),
    time VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS posts (
    postID INT AUTO_INCREMENT PRIMARY KEY,
    ownerID INT NOT NULL,
    name VARCHAR(50),
    status BOOLEAN,
    postType BOOLEAN,
    description VARCHAR(200),
    itemID INT NULL,
    locationID INT NULL,
    FOREIGN KEY (itemID) REFERENCES items(itemID),
    FOREIGN KEY (locationID) REFERENCES locations(locationID),
    FOREIGN KEY (ownerID) REFERENCES users(UCID)
);

CREATE TABLE IF NOT EXISTS messages (
    messageID INT AUTO_INCREMENT PRIMARY KEY,
    senderID INT NOT NULL,
    recipientID INT NOT NULL,
    content TEXT NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO users (UCID, name, email, password) VALUES
(1, 'Test User', 'test@example.com', 'hashed_password_here'),
(2, 'Bob User', 'bob@example.com', 'hashed_password_here'),
(3, 'Charlie User', 'charlie@example.com', 'hashed_password_here');

INSERT INTO items (itemID, description, category, quantity) VALUES
(1, 'Phone', 'Electronic', 1),
(2, 'Dog', 'Pet', 1),
(3, 'Banana', 'Food', 12);

INSERT INTO locations (locationID, description, date, time) VALUES
(1, 'MS 116', '2025-01-01', '12:00'),
(2, 'EN G 60', '2025-01-02', '13:00'),
(3, 'Outside of Hunter Commons', '2025-01-03', '14:00');

INSERT INTO posts (postID, ownerID, name, status, postType, description, itemID, locationID) VALUES
(1, 1, 'Alice', TRUE, FALSE, 'First post', NULL, 1),
(2, 2, 'Bob', FALSE, TRUE, 'Second post', NULL, 2),
(3, 3, 'Charlie', TRUE, FALSE, 'Third post', NULL, 3);