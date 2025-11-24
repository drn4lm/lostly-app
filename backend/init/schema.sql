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
    type BOOLEAN
    locationCode VARCHAR(50)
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
    recepientID INT NOT NULL,
    content TEXT NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
);

INSERT INTO posts (postID, name, status, type, locationCode)
VALUES
(1, 'Alice', TRUE, FALSE, 'LOC001'),
(2, 'Bob', FALSE, TRUE, 'LOC002'),
(3, 'Charlie', TRUE,  FALSE, 'LOC003');

INSERT INTO items (itemID, description, category, quantity)
VALUES
(1, 'Phone', TRUE, 'Electronic', 1),
(2, 'Dog', FALSE, 'Pet', 1),
(3, 'Banana', TRUE, 'Food', 12);
