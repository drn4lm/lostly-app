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

-- Insert sample users (passwords: 'password123' hashed )
INSERT INTO users (username, email, password_hash)
VALUES
('Sarah', 'sarah@gmail.com', 'scrypt:32768:8:1$UU3d0SoDeuHsBDAo$20c8f51cfc8db0898a5712138abe7c93e69edad81e2c6a787974c813bc727bede12da58aea1005618d5b7888ae2035b34ed98e3481d47ecb55f62b2e6b22645c'),
('Michael', 'michael@gmail.com', 'scrypt:32768:8:1$UU3d0SoDeuHsBDAo$20c8f51cfc8db0898a5712138abe7c93e69edad81e2c6a787974c813bc727bede12da58aea1005618d5b7888ae2035b34ed98e3481d47ecb55f62b2e6b22645c'),
('Jessica', 'jessica@gmail.com', 'scrypt:32768:8:1$UU3d0SoDeuHsBDAo$20c8f51cfc8db0898a5712138abe7c93e69edad81e2c6a787974c813bc727bede12da58aea1005618d5b7888ae2035b34ed98e3481d47ecb55f62b2e6b22645c'),
('David', 'david@gmail.com', 'scrypt:32768:8:1$UU3d0SoDeuHsBDAo$20c8f51cfc8db0898a5712138abe7c93e69edad81e2c6a787974c813bc727bede12da58aea1005618d5b7888ae2035b34ed98e3481d47ecb55f62b2e6b22645c'),
('Emily', 'emily@gmail.com', 'scrypt:32768:8:1$UU3d0SoDeuHsBDAo$20c8f51cfc8db0898a5712138abe7c93e69edad81e2c6a787974c813bc727bede12da58aea1005618d5b7888ae2035b34ed98e3481d47ecb55f62b2e6b22645c'),
('James', 'james@gmail.com', 'scrypt:32768:8:1$UU3d0SoDeuHsBDAo$20c8f51cfc8db0898a5712138abe7c93e69edad81e2c6a787974c813bc727bede12da58aea1005618d5b7888ae2035b34ed98e3481d47ecb55f62b2e6b22645c'),
('Emma', 'emma@gmail.com', 'scrypt:32768:8:1$UU3d0SoDeuHsBDAo$20c8f51cfc8db0898a5712138abe7c93e69edad81e2c6a787974c813bc727bede12da58aea1005618d5b7888ae2035b34ed98e3481d47ecb55f62b2e6b22645c'),
('Daniel', 'daniel@gmail.com', 'scrypt:32768:8:1$UU3d0SoDeuHsBDAo$20c8f51cfc8db0898a5712138abe7c93e69edad81e2c6a787974c813bc727bede12da58aea1005618d5b7888ae2035b34ed98e3481d47ecb55f62b2e6b22645c'),
('Olivia', 'olivia@gmail.com', 'scrypt:32768:8:1$UU3d0SoDeuHsBDAo$20c8f51cfc8db0898a5712138abe7c93e69edad81e2c6a787974c813bc727bede12da58aea1005618d5b7888ae2035b34ed98e3481d47ecb55f62b2e6b22645c'),
('Matthew', 'matthew@gmail.com', 'scrypt:32768:8:1$UU3d0SoDeuHsBDAo$20c8f51cfc8db0898a5712138abe7c93e69edad81e2c6a787974c813bc727bede12da58aea1005618d5b7888ae2035b34ed98e3481d47ecb55f62b2e6b22645c')
ON DUPLICATE KEY UPDATE username=VALUES(username);

INSERT INTO items (description, category, quantity, image_url)
VALUES
('AirPods in light blue case', 'Electronics', 1, '/images/airpods_lightblue.jpg'),
('Blue iPhone 13', 'Electronics', 1, '/images/blue_iphone13.jpg'),
('Blue notebook', 'Personal Items', 1, '/images/blue_notebook.jpg'),
('Brown leather wallet', 'Personal Items', 1, '/images/brown_wallet.webp'),
('Car keys with black fob', 'Personal Items', 1, '/images/carkeys.webp'),
('Glass food container', 'Miscellaneous', 1, '/images/glass_container.jpg'),
('Red winter jacket', 'Clothing', 1, '/images/red_jacket.jpg'),
('Red insulated water bottle', 'Miscellaneous', 1, '/images/red_waterbottle.jpg'),
('Silver ring with gemstone', 'Clothing', 1, '/images/ring.jpg'),
('Silver stainless steel water bottle', 'Miscellaneous', 1, '/images/silver_bottle.webp')
ON DUPLICATE KEY UPDATE description=VALUES(description);

INSERT INTO locations (description, date, time)
VALUES
('ICT Building, 4th floor study desks', '2025-11-28', '09:30'),
('TFDL 1st floor', '2025-11-27', '14:15'),
('ENGA 201', '2025-11-26', '11:00'),
('Mac Hall', '2025-11-28', '12:30'),
('Lot 11, near meter', '2025-11-27', '16:45'),
('EEEL 151', '2025-11-25', '10:20'),
('Womens gym locker room', '2025-11-29', '17:00'),
('Campus Starbucks', '2025-11-28', '08:45'),
('Outside ST 140', '2025-11-26', '13:15'),
('Jack Simpsons Bleachers', '2025-11-27', '15:30')
ON DUPLICATE KEY UPDATE description=VALUES(description);

-- status: 0 = not returned, 1 = returned; postType: 0 = lost, 1 = found)
INSERT INTO posts (ownerID, name, status, postType, description, itemID, locationID)
VALUES
(1, 'Sarah', 0, 0, 'Lost my AirPods in light blue case during study session', 1, 1),
(2, 'Michael', 0, 1, 'Found a blue iPhone 13 in TFDL', 2, 2),
(3, 'Jessica', 0, 0, 'Lost my blue notebook with class notes', 3, 3),
(4, 'David', 0, 1, 'Found a brown leather wallet on the floor beside Bake Chef', 4, 4),
(5, 'Emily', 0, 0, 'Lost my car keys with black fob in Lot 11', 5, 5),
(6, 'James', 0, 1, 'Found a glass container', 6, 6),
(7, 'Emma', 0, 0, 'Lost my red jacket in the locker room', 7, 7),
(8, 'Daniel', 0, 1, 'Found a red water bottle at Starbucks', 8, 8),
(9, 'Olivia', 0, 0, 'Lost my silver ring', 9, 9),
(10, 'Matthew', 0, 1, 'Found a silver water bottle on the bleachers', 10, 10)
ON DUPLICATE KEY UPDATE name=VALUES(name);

INSERT INTO messages (senderID, recipientID, content, timestamp)
VALUES
-- Conversation 1: Michael (2) and Sarah (1)
(2, 1, 'Hi Sarah, I saw your post about lost AirPods. I found an iPhone, not AirPods, but wanted to check if you saw anything else?', '2025-11-28 10:15:00'),
(1, 2, 'Thanks for reaching out Michael! I haven''t seen an iPhone but I''ll keep an eye out.', '2025-11-28 10:17:30'),
(2, 1, 'No problem! Hope you find your AirPods soon.', '2025-11-28 10:18:15'),
-- Conversation 2: David (4) and Jessica (3)
(4, 3, 'Hey Jessica, I found a wallet in Mac Hall. Did you happen to see a blue notebook anywhere?', '2025-11-27 14:20:00'),
(3, 4, 'No wallet for me David, but thanks for checking! Hope you find the owner.', '2025-11-27 14:22:45'),
(4, 3, 'No problem! Good luck finding your notebook.', '2025-11-27 14:23:30'),
-- Conversation 3: James (6) and Emily (5)
(6, 5, 'Hi Emily, saw you lost car keys. I found a glass container but no keys. Have you checked with campus security?', '2025-11-28 11:30:00'),
(5, 6, 'Good idea James! I''ll head there now. Thanks!', '2025-11-28 11:32:10'),
(6, 5, 'Let me know if you find them!', '2025-11-28 11:33:00'),
-- Conversation 4: Daniel (8) and Emma (7)
(8, 7, 'Emma, I found a red water bottle at Starbucks. Is your red jacket still missing?', '2025-11-29 09:00:00'),
(7, 8, 'Yes still looking for it! Was it in the locker room area?', '2025-11-29 09:02:30'),
(8, 7, 'No, found the bottle at Starbucks. Maybe check the gym lost and found?', '2025-11-29 09:04:00'),
(7, 8, 'Will do, thanks Daniel!', '2025-11-29 09:05:15'),
-- Conversation 5: Matthew (10) and Olivia (9)
(10, 9, 'Olivia, I saw your post about the silver ring. Where did you lose it?', '2025-11-27 16:00:00'),
(9, 10, 'Outside ST 140! Have you seen it?', '2025-11-27 16:01:45'),
(10, 9, 'I found a water bottle on the bleachers, not a ring. But I''ll keep my eyes open for you!', '2025-11-27 16:03:30'),
(9, 10, 'Thank you so much Matthew! I really appreciate it.', '2025-11-27 16:04:00')
ON DUPLICATE KEY UPDATE content=VALUES(content);

