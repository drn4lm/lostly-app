CREATE TABLE IF NOT EXISTS posts (
    postID INT PRIMARY KEY,
    name VARCHAR(50),
    status BOOLEAN,
    phoneNumber BIGINT,
    locationCode VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS items (
    itemID INT PRIMARY KEY,
    description VARCHAR(200),
    category VARCHAR(200),
    quantity INT
);

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(150) NOT NULL UNIQUE,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL
);

INSERT INTO posts (postID, name, status, phoneNumber, locationCode)
VALUES
(1, 'Alice', TRUE, 1234567890, 'LOC001'),
(2, 'Bob', FALSE, 9876543210, 'LOC002'),
(3, 'Charlie', TRUE, 5556667777, 'LOC003');

-- INSERT INTO items (itemID, description, category, quantity)
-- VALUES
-- (1, 'Phone', TRUE, 'Electronic', 1),
-- (2, 'Dog', FALSE, 'Pet', 1),
-- (3, 'Banana', TRUE, 'Food', 12);
