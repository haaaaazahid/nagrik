<div align="center">

<br/>

![Nagrik Banner](https://capsule-render.vercel.app/api?type=waving&color=8b5cf6&height=200&section=header&text=NAGRIK&fontSize=80&fontColor=ffffff&fontAlignY=38&desc=Advanced%20Civic%20Intelligence%20Platform&descAlignY=58&descSize=20&animation=fadeIn)

<br/>

[![Live Demo](https://img.shields.io/badge/🌐%20Live%20Demo-nagrik--six.vercel.app-8b5cf6?style=for-the-badge&logo=vercel&logoColor=white)](https://nagrik-six.vercel.app)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](https://mysql.com)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-Real--time-010101?style=for-the-badge&logo=socket.io&logoColor=white)](https://socket.io)
[![License](https://img.shields.io/badge/License-MIT-10b981?style=for-the-badge)](LICENSE)

<br/>

### 🏙️ A production-ready, full-stack civic governance platform where citizens report, verify, and resolve real public infrastructure issues — powered by real-time WebSockets, AI transcription, and community engagement.

<br/>

> *"Bridging the gap between citizens and local government through technology, transparency, and community."*

<br/>

</div>

---

## 📌 Table of Contents

- [About](#-about-the-project)
- [Live Demo](#-live-demo)
- [Tech Stack](#-tech-stack)
- [System Architecture](#-system-architecture)
- [Features](#-features)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [API Reference](#-api-reference)
- [Roadmap](#-roadmap)
- [Author](#-author)

---

## 🧠 About the Project

**NAGRIK** *(Hindi for "Citizen")* is a civic tech platform built for Indian cities that empowers citizens to report and track infrastructure issues — potholes, water leaks, power outages, waste dumping, and more — directly to the responsible government department. Every complaint is geo-tagged, media-supported, community-verified, and tracked in real time.

This is not a prototype. NAGRIK is a **production-deployed**, **feature-complete** full-stack application with a real-time admin intelligence center, AI-powered voice transcription, Socket.IO live events, and a modern glassmorphism UI.

### 🎯 Problem

India's civic complaint systems are **fragmented, opaque, and unaccountable**. Citizens submit complaints with no tracking, no visibility, and no community support.

### ✅ What NAGRIK Solves

| Pain Point | NAGRIK Solution |
|---|---|
| No complaint tracking | Real-time status updates with notifications |
| No community support | Boost, verify & comment on reports |
| No admin visibility | Live analytics dashboard + heatmap |
| No media evidence | Photos, videos & AI-transcribed voice notes |
| No geo-precision | EXIF metadata + interactive map pinning |

---

## 🌐 Live Demo

| | URL |
|---|---|
| 🟢 **Production App** | [https://nagrik-six.vercel.app](https://nagrik-six.vercel.app) |
| 🔵 **Admin Dashboard** | [https://nagrik-six.vercel.app/admin](https://nagrik-six.vercel.app/admin) |

---

## 🛠 Tech Stack

### Frontend

| Technology | Purpose |
|---|---|
| **React 18** + **Vite** | Component-based UI with blazing-fast HMR |
| **Tailwind CSS** | Utility-first styling + custom glassmorphism design system |
| **Framer Motion** | Smooth page transitions and micro-animations |
| **TanStack React Query** | Server state, caching, background refetching |
| **React Router v6** | Client-side navigation |
| **Recharts** | Line charts, pie charts for admin analytics |
| **React Leaflet** | Interactive live complaint map |
| **Axios** | HTTP client |
| **Lucide React** | Consistent icon system |

### Backend

| Technology | Purpose |
|---|---|
| **Node.js** + **Express** | RESTful API server |
| **Sequelize ORM** | Database modeling and migrations |
| **MySQL** | Relational data storage |
| **Socket.IO** | Real-time bidirectional event broadcasting |
| **Multer** | Multi-modal file upload (images, video, audio) |
| **JWT** | Stateless token-based authentication |
| **Bcrypt** | Secure password hashing |

### External Services

| Service | Purpose |
|---|---|
| ☁️ **Cloudinary** | Media CDN — image, video, audio storage & delivery |
| 🤖 **OpenAI Whisper** | AI-powered voice note transcription |
| 🔐 **Google OAuth 2.0** | One-click citizen sign-in |
| 🗺️ **Google Maps API** | Geo-tagging and map rendering |
| 🔥 **Firebase Admin SDK** | Auth verification and push notifications |

---

## 🏗 System Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                   CLIENT  (React + Vite)                      │
│          localhost:5173   ·   nagrik-six.vercel.app           │
└────────────────────────────┬─────────────────────────────────┘
                             │  REST API  +  Socket.IO
                             ▼
┌──────────────────────────────────────────────────────────────┐
│                  SERVER  (Node.js + Express)                  │
│                       localhost:4000                          │
│                                                               │
│   ┌──────────┐   ┌────────────┐   ┌──────────┐   ┌───────┐  │
│   │  Routes  │   │Controllers │   │Middleware│   │Socket │  │
│   │/complaints│   │ complaint  │   │  Auth    │   │  IO   │  │
│   │ /admin   │   │   admin    │   │  Upload  │   │Service│  │
│   │  /auth   │   │   auth     │   │  CORS    │   │       │  │
│   └──────────┘   └────────────┘   └──────────┘   └───────┘  │
└────────────────────────────┬─────────────────────────────────┘
                             │  Sequelize ORM
                             ▼
┌──────────────────────────────────────────────────────────────┐
│                    MySQL  Database  :3306                      │
│                                                               │
│   Users · Complaints · Comments · Likes · Departments         │
│   Media · AudioReports · Notifications                        │
└──────────────────────────────────────────────────────────────┘
                             │
           ┌─────────────────┼──────────────────┐
           ▼                 ▼                  ▼
      Cloudinary          OpenAI         Google + Firebase
      (Media CDN)        (Whisper)      (OAuth · Maps · FCM)
```

---

## 💎 Features

### 👤 Citizen Experience

- **Multi-modal Reporting** — Submit complaints with up to 5 photos, 2 videos, and 1 AI-transcribed voice note
- **Precise Geo-Tagging** — EXIF metadata extraction + interactive map pin placement
- **Real-time Feed** — Browse, search, and filter all community reports by category, status, and priority
- **Boost System** — Like/boost reports to amplify visibility
- **Verification System** — Personally verify reports; 10 verifications auto-marks a complaint as 🔥 Trending
- **Community Threads** — Nested comment discussions with real-time Socket.IO updates
- **Live Notifications** — Instant alerts for boosts, comments, verifications, and status changes
- **Personal Dashboard** — Track all submitted complaints and their live status

### 🛡️ Admin Intelligence Center

- **Analytics Overview** — Total, unresolved, and resolved complaint counts at a glance
- **Daily Incident Volume** — Line chart of complaint trends over time
- **Category Distribution** — Pie chart breakdown by issue type
- **Live Complaint Map** — Leaflet-powered map with real-time complaint markers
- **Report Feed** — Searchable, filterable table with inline status management
- **Smart Actions Dropdown** — Viewport-aware dropdown (auto-detects space, opens up or down)
- **One-click CSV Export** — Export any filtered view to CSV instantly
- **User Management** — Promote or revoke admin access for any registered citizen
- **Real-time Broadcasts** — All status changes pushed live via Socket.IO

### 🔐 Security & Auth

- Google OAuth 2.0 + Firebase Admin SDK verification
- JWT stateless session management (7-day expiry)
- Role-based access control — `citizen` · `department` · `admin`
- Bcrypt password hashing
- Protected API routes with auth middleware
- Environment-secured secrets (no keys in source)

---

## 📁 Project Structure

```
nagrik/
│
├── frontend/                         # React + Vite application
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Feed.jsx              # Public complaint feed
│   │   │   ├── Report.jsx            # Submit new complaint
│   │   │   ├── Dashboard.jsx         # Citizen personal dashboard
│   │   │   ├── AdminDashboard.jsx    # Admin command center
│   │   │   └── ComplaintDetail.jsx   # Single complaint view
│   │   ├── components/               # Reusable UI components
│   │   ├── hooks/                    # Custom React hooks
│   │   └── utils/                    # Helper functions
│   ├── .env
│   └── vite.config.js
│
├── backend/                          # Node.js + Express API
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── complaintController.js
│   │   │   ├── adminController.js
│   │   │   └── authController.js
│   │   ├── models/
│   │   │   ├── Complaint.js
│   │   │   ├── User.js
│   │   │   ├── Department.js
│   │   │   ├── Comment.js
│   │   │   ├── Like.js
│   │   │   ├── Media.js
│   │   │   ├── AudioReport.js
│   │   │   └── Notification.js
│   │   ├── routes/
│   │   │   ├── complaints.js
│   │   │   ├── admin.js
│   │   │   └── auth.js
│   │   ├── middleware/
│   │   │   └── authMiddleware.js
│   │   └── services/
│   │       ├── socket.js
│   │       ├── cloudinary.js
│   │       └── whisper.js
│   ├── .env
│   └── server.js
│
├── .gitignore
├── package.json                      # Root monorepo scripts
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18+
- **MySQL** v8.0+ running on port `3306`
- **npm** v9+

### 1. Clone the Repository

```bash
git clone https://github.com/haaaaazahid/nagrik.git
cd nagrik
```

### 2. Create the Database

```sql
CREATE DATABASE nagrik_db;
```

### 3. Install All Dependencies

```bash
npm run install:all
```

### 4. Configure Environment Variables

Fill in your values in `backend/.env` and `frontend/.env` using the templates below.

### 5. Start Development Servers

```bash
npm run dev
```

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:4000/api |
| Database | localhost:3306 |

---

## 🔑 Environment Variables

### `backend/.env`

```env
PORT=4000
NODE_ENV=development

# DATABASE
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=nagrik_db
DB_DIALECT=mysql

# SECURITY
JWT_SECRET=your_long_random_jwt_secret
JWT_EXPIRES_IN=7d

# GOOGLE OAUTH
GOOGLE_CLIENT_ID=your_google_client_id
ADMIN_EMAILS=your_admin_email@gmail.com

# CLOUDINARY
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# OPENAI
OPENAI_API_KEY=your_openai_api_key

# FIREBASE ADMIN
FIREBASE_PROJECT_ID=your_firebase_project_id
FIREBASE_CLIENT_EMAIL=your_firebase_client_email
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_KEY\n-----END PRIVATE KEY-----\n"
```

### `frontend/.env`

```env
VITE_API_BASE_URL=http://localhost:4000/api
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

> ⚠️ **Never commit your `.env` files.** Both are protected by `.gitignore`.

---

## 📡 API Reference

### Complaints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/complaints` | Public | Fetch all complaints with optional filters |
| `GET` | `/api/complaints/:id` | Public | Fetch single complaint by ID |
| `POST` | `/api/complaints` | 🔒 Citizen | Submit new complaint with media |
| `POST` | `/api/complaints/:id/like` | 🔒 Citizen | Boost or un-boost a complaint |
| `POST` | `/api/complaints/:id/comment` | 🔒 Citizen | Add a comment |
| `POST` | `/api/complaints/:id/verify` | 🔒 Citizen | Verify a complaint |
| `PUT` | `/api/complaints/:id/status` | 🔒 Admin | Update complaint status |
| `DELETE` | `/api/complaints/:id` | 🔒 Admin | Delete a complaint |

### Admin

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/admin/stats` | 🔒 Admin | Dashboard statistics and chart data |
| `GET` | `/api/admin/heatmap` | 🔒 Admin | All geo-tagged complaints for live map |
| `GET` | `/api/admin/users` | 🔒 Admin | All registered users |
| `PUT` | `/api/admin/users/:id/role` | 🔒 Admin | Promote or revoke admin role |

### Complaint ID Format

```
Format  :  NGK-{YEAR}-{6_CHAR_HEX}
Example :  NGK-2026-48FE6E
```

### Categories

| Code | Label |
|---|---|
| `ROADS` | Roads & Potholes |
| `WATER` | Water Supply |
| `ELEC` | Electricity |
| `WASTE` | Waste Management |
| `SAFETY` | Public Safety |
| `TRAFFIC` | Traffic Issues |
| `HEALTH` | Health & Sanitation |

### Status Flow

```
Pending  ──►  In Review  ──►  Resolved
                         ──►  Rejected
```

---

## 🗺️ Roadmap

- [x] Multi-modal complaint submission (photo, video, audio)
- [x] AI voice transcription via OpenAI Whisper
- [x] Real-time Socket.IO notifications
- [x] Admin analytics dashboard with charts
- [x] Live complaint map with Leaflet markers
- [x] Community boost and verification system
- [x] CSV export for admin reports
- [x] Role-based access control
- [x] Google OAuth + Firebase authentication
- [ ] React Native mobile app
- [ ] AI auto-categorization of complaints
- [ ] Department portal with SLA tracking
- [ ] FCM push notifications
- [ ] Multi-city and multi-language support
- [ ] Public API for third-party integrations

---

## 👨‍💻 Author

<div align="center">

<br/>

### Mohd Zahid Shaikh

**Full-Stack Developer** · Building real-world products that solve real problems

<br/>

[![GitHub](https://img.shields.io/badge/GitHub-haaaaazahid-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/haaaaazahid)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Mohd%20Zahid%20Shaikh-0077B5?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/mohd-zahid-shaikh-378829317)
[![Email](https://img.shields.io/badge/Email-shaikhmohdzahid992@gmail.com-D14836?style=for-the-badge&logo=gmail&logoColor=white)](mailto:shaikhmohdzahid992@gmail.com)

<br/>

</div>

---

<div align="center">

![Footer](https://capsule-render.vercel.app/api?type=waving&color=8b5cf6&height=120&section=footer)

**⭐ If this project impressed you, please consider giving it a star — it means a lot! ⭐**

*Made with ❤️ for Indian cities · NAGRIK © 2026 · Mohd Zahid Shaikh*

</div>