Lostly Backend Setup:

This guide explains how to set up and run the Lostly backend locally using Docker with MySQL and Python

Prerequisites:

- Git installed
- Python 3.x installed
- Docker Desktop installed

Setup Instructions:

- Install Python dependencies (only required the first time)

    `pip install -r requirements.txt`

- Start Docker Desktop

- Navigate to the backend directory

    `cd backend`

- Start Docker containers

    `docker-compose up -d`

- (Optional) Verify Docker container using:

    `docker ps`

(Status should show Up and the ports should be listed)

- Run the Python application

    `python app.py`

If you encounter any issues, make sure Docker Desktop is running and that ports required by the database are free.

--------------------------------------------------------------------------------------------------------------------

Lostly Frontend Setup: 

This guide explains how to set up and run the Lostly frontend locally using React and Vite

Setup Instructions:

- Navigate to the frontend directory

    `cd frontend`

- Install dependencies

    `npm install`

- Run app using:

    `npm run dev`

