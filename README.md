# NAGRIK – Advanced Civic Intelligence Platform

## 🏙️ Overview
NAGRIK is a production-ready, futuristic civic governance platform that empowers citizens to report public issues with AI-driven classification and real-time administrative monitoring.

## 🛠️ System Architecture (Ports)
To avoid confusion, the platform uses the following port standards:
- **Frontend**: `http://localhost:5173` (Vite Dev Server)
- **Backend API**: `http://localhost:4000` (Node/Express)
- **Database**: `localhost:3306` (MySQL)

## 🚀 Quick Start (Local Development)

### 1. Prerequisites
- **MySQL Server**: Must be running on port 3306.
- **Database**: Create a database named `nagrik_db`.

### 2. Environment Setup
- **Backend**: Open `backend/.env` and set your `DB_PASSWORD`.
- **Frontend**: Open `frontend/.env` and ensure `VITE_API_BASE_URL` is set to `http://localhost:4000/api`.

### 3. Installation
From the root directory, install all dependencies:
```bash
npm run install:all
```

### 4. Run the Application
Start both frontend and backend concurrently:
```bash
npm run dev
```

## 💎 Features
- **Futuristic UI**: Glassmorphism, neon gradients, and Framer Motion animations.
- **Multi-modal Reporting**: Support for Photos, Videos, and Voice (with AI Transcription).
- **Exact Geo-Tagging**: EXIF metadata extraction for precise issue location.
- **Admin Command Center**: Real-time analytics, daily incident volume charts, and live heatmaps.
- **Social Engagement**: Citizen verification system, boosts, and real-time community threads.

## 🔑 External Service Config
To enable full functionality, fill in the following keys in your `.env` files:
- **Google Maps API**: For the interactive reporting map and admin heatmap.
- **Firebase/Google OAuth**: For secure citizen authentication.
- **Cloudinary**: For media storage.
- **OpenAI Whisper**: For audio-to-text transcription.

---
*Developed by Antigravity – Empowering the cities of tomorrow.*
