# AgriLearn Portal (MERN LMS)

A simple Learning Management System for agricultural education built with the MERN stack (MongoDB, Express, React, Node). Supports roles: **Admin**, **Trainer**, **Learner**. Features include course creation, enrollment, announcements, and trainer dashboards.

## Tech Stack
- **Client:** React (Vite), Axios, Bootstrap
- **Server:** Node.js, Express.js, Mongoose, JWT Auth
- **DB:** MongoDB

## Local Setup

### 1) Clone & install
```bash
git clone https://github.com/DarshanaBodhak/AgriLearn-LMS.git
cd AgriLearn-LMS

# server
copy server\.env.example server\.env
cd server
npm install
npm run dev