CREATE TABLE IF NOT EXISTS posts (
    postID INT PRIMARY KEY,
    name VARCHAR(50),
    status BOOLEAN,
    phoneNumber BIGINT,
    locationCode VARCHAR(50)
);

INSERT INTO posts (postID, name, status, phoneNumber, locationCode)
VALUES
(1, 'Alice', TRUE, 1234567890, 'LOC001'),
(2, 'Bob', FALSE, 9876543210, 'LOC002'),
(3, 'Charlie', TRUE, 5556667777, 'LOC003');
