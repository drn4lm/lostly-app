CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(150) NOT NULL UNIQUE,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS items (
    itemID INT AUTO_INCREMENT PRIMARY KEY,
    description VARCHAR(200),
    category VARCHAR(200),
    quantity INT,
    image_url VARCHAR(500)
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
    FOREIGN KEY (ownerID) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS messages (
    messageID INT AUTO_INCREMENT PRIMARY KEY,
    senderID INT NOT NULL,
    recipientID INT NOT NULL,
    content TEXT NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (senderID) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (recipientID) REFERENCES users(id) ON DELETE CASCADE
);

-- Insert sample users (passwords: 'password123' hashed with werkzeug)
INSERT INTO users (username, email, password_hash)
VALUES
('alex', 'alex@example.com', 'scrypt:32768:8:1$s1pUCFl80Jp4Va3g$8d7585488a1030e45aa98e04aa014f9d676351a267a52e775ecb8f1a239a5057944ad933ee59b541b28ebd2e95c8fc880a06db6bf78815c2946c130ec0dcf832'),
('jordan', 'jordan@example.com', 'scrypt:32768:8:1$kGdDdaMMgl1D4Y43$6e26bd8cb24cd01d2f0cafb05b6b6e9b45570bd0bb04f0a54d81ee1313a483fe568a262a50cb8f33eacdec266c3a781b00da71be73c7e8897668770165be81b7'),
('taylor', 'taylor@example.com', 'scrypt:32768:8:1$f4ERQeNNubaD2jul$6beae04f90cdff49ee953b512599c68cca523782392401d9219b1ef5439a30aef1a882d66b9dfd59de2ac5050aca6e52156b49ccbfea5d514eec5ab43177f727')
ON DUPLICATE KEY UPDATE username=VALUES(username);

-- Insert sample items
INSERT INTO items (description, category, quantity)
VALUES
('Black backpack with laptop inside', 'Personal Items', 1),
('iPhone 13 Pro, blue case', 'Electronics', 1),
('Red winter jacket, size M', 'Clothing', 1),
('Silver water bottle with stickers', 'Miscellaneous', 1)
ON DUPLICATE KEY UPDATE description=VALUES(description);

INSERT INTO locations (description, date, time)
VALUES
('ICT Building, 2nd floor near Room 201', '2025-11-26', '14:30'),
('Library main entrance', '2025-11-27', '10:15'),
('Science Theatres hallway', '2025-11-25', '16:45'),
('Engineering cafeteria', '2025-11-28', '12:00')
ON DUPLICATE KEY UPDATE description=VALUES(description);

-- Insert sample posts (status: 0=not returned, 1=returned; postType: 0=lost, 1=found)
INSERT INTO posts (ownerID, name, status, postType, description, itemID, locationID)
VALUES
(1, 'alex', 0, 0, 'Lost my backpack with all my coursework', 1, 1),
(2, 'jordan', 0, 1, 'Found an iPhone near the library', 2, 2),
(1, 'alex', 0, 0, 'Lost my jacket after class', 3, 3),
(3, 'taylor', 0, 1, 'Found a water bottle in the cafeteria', 4, 4)
ON DUPLICATE KEY UPDATE name=VALUES(name);

INSERT INTO messages (senderID, recipientID, content)
VALUES
(2, 1, 'Hi, I think I found your backpack!'),
(1, 2, 'Really? That would be amazing, thank you!'),
(3, 1, 'Is the jacket still available?'),
(1, 3, 'Yes, I still haven''t found it yet')
ON DUPLICATE KEY UPDATE content=VALUES(content);

