Sweet Shop Management System
Table of Contents

Project Overview

Technologies Used

Features

Installation Instructions

How to Run the Project Locally

Running Tests

AI Usage

Licenses

Project Overview

The Sweet Shop Management System is a full-stack application designed to manage sweet inventory and sales. The system provides a backend API (RESTful) to manage authentication, user roles, inventory, and sales. The frontend is a single-page React application that interacts with the API to provide a dynamic and interactive user interface.

Backend Features:

User Authentication (Registration & Login)

Admin and User Role Management (with JWT-based authentication)

CRUD operations for managing sweets in the inventory

Search functionality for filtering sweets by name, category, or price range

Inventory management with purchase and restock functionality (admin only)

Frontend Features:

User Registration and Login Forms

Admin Dashboard for managing sweets

Ability to view, edit, delete, and add sweets

Search functionality for filtering sweets

Admin-specific controls to add new sweets and manage inventory

Technologies Used

Frontend: React, JavaScript, HTML5, CSS3

Backend: Node.js, Express.js

Database: PostgreSQL

Authentication: JWT (JSON Web Token)

API Testing: Jest, Supertest

Styling: Custom CSS for layout and design

Features
User Authentication:

User Registration: Allows new users to register using their email and password.

User Login: Allows registered users to log in and receive a JWT token for authentication.

Role-Based Authentication: Admins can manage sweets, while regular users can view and purchase sweets.

Sweets Management:

Admin Features: Admins can add, edit, delete, and restock sweets.

User Features: Users can view the list of sweets and purchase them. The "Purchase" button will be disabled if the quantity is 0.

Inventory Management:

Add Sweet: Admins can add new sweets to the inventory.

Edit Sweet: Admins can edit existing sweet details.

Delete Sweet: Admins can delete sweets from the inventory.

Search and Filter:

Users and Admins can search and filter sweets by name, category, and price range.

Installation Instructions

Clone the repository:

git clone https://github.com/yourusername/sweet-shop-management-system.git
cd sweet-shop-management-system


Install dependencies:

Backend:

cd backend
npm install


Frontend:

cd frontend
npm install

How to Run the Project Locally
Backend:

Make sure you have PostgreSQL installed and running locally.

Create a .env file in the backend folder and define the following environment variables:

DATABASE_URL=your-database-url
JWT_SECRET=your-secret-key
FRONTEND_URL=http://localhost:3000


Run the backend server:

cd backend
npm run start


The backend will be running on http://localhost:3000.

Frontend:

In the frontend folder, create a .env file and define the following:

REACT_APP_API_URL=http://localhost:3000/api


Run the frontend:

cd frontend
npm start


The frontend will be running on http://localhost:3001.

Running Tests

The project includes tests for the backend API using Jest and Supertest.

To run the backend tests:

cd backend
npm run test


To run the frontend tests:

cd frontend
npm test

AI Usage
AI Tools Used:

GitHub Copilot: Used to help generate boilerplate code for backend endpoints and frontend components, as well as assistance with writing unit tests.

ChatGPT: Used to help structure the API and implement JWT authentication and role-based access control.

How AI Was Used:

GitHub Copilot: Assisted in writing basic routing for API endpoints, generating form components for adding sweets in the frontend, and provided code suggestions for handling errors.

ChatGPT: Provided suggestions on implementing the JWT authentication flow, including token generation and role validation. Additionally, it was used for brainstorming and refining logic for handling user roles (admin vs regular user).

Reflection on AI Usage:

GitHub Copilot was a valuable tool for generating code snippets quickly, reducing development time. It helped ensure that repetitive tasks such as setting up forms, backend endpoints, and error handling were done efficiently.

ChatGPT was especially helpful for understanding and implementing best practices for authentication and authorization. The AI was useful in generating the flow for JWT authentication and role-based access control, which are critical components of this project.

Impact on Workflow: AI tools significantly enhanced productivity, allowing for faster development and debugging. However, manual code reviews were still necessary to ensure that the generated code met project-specific requirements.

Licenses

This project is licensed under the MIT License. See the LICENSE
 file for more information.

Acknowledgments

The inspiration for this project came from building a practical and fully functional admin panel to manage the sweets shop.

The AI tools used helped in accelerating the development process by providing insights into implementation patterns.