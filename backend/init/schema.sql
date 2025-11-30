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
