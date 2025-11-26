CREATE TABLE IF NOT EXISTS users (
    UCID INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    email VARCHAR(150),
    password VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS posts (
    postID INT PRIMARY KEY,
    ownerID INT NOT NULL,
    name VARCHAR(50),
    status BOOLEAN,
    postType BOOLEAN,
    locationCode VARCHAR(50),
    FOREIGN KEY (ownerID) REFERENCES users(UCID)
);

CREATE TABLE IF NOT EXISTS items (
    itemID INT PRIMARY KEY,
    description VARCHAR(200),
    category VARCHAR(200),
    quantity INT
);

CREATE TABLE IF NOT EXISTS messages (
    messageID INT AUTO_INCREMENT PRIMARY KEY,
    senderID INT NOT NULL,
    recipientID INT NOT NULL,
    content TEXT NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO users (UCID, name, email, password)
VALUES
(1, 'Test User', 'test@example.com', 'hashed_password_here'),
(2, 'Bob User', 'bob@example.com', 'hashed_password_here'),
(3, 'Charlie User', 'charlie@example.com', 'hashed_password_here');

INSERT INTO posts (postID, ownerID, name, status, postType, locationCode)
VALUES
(1, 1, 'Alice', TRUE, FALSE, 'LOC001'),
(2, 2, 'Bob', FALSE, TRUE, 'LOC002'),
(3, 3, 'Charlie', TRUE,  FALSE, 'LOC003');

INSERT INTO items (itemID, description, category, quantity)
VALUES
(1, 'Phone', 'Electronic', 1),
(2, 'Dog', 'Pet', 1),
(3, 'Banana', 'Food', 12);
