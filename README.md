# 🌍 ConfencingPro  
### AI-Powered Multilingual Video Conferencing Web Application  

![Status](https://img.shields.io/badge/status-active-success)
![Tech](https://img.shields.io/badge/stack-MERN-blue)
![WebRTC](https://img.shields.io/badge/WebRTC-enabled-orange)
![License](https://img.shields.io/badge/license-Academic-lightgrey)

> 🚀 **Breaking Language Barriers. Instantly.**

---

## 📖 Table of Contents

- [Overview](#-overview)
- [Objective](#-objective)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [System Architecture](#-system-architecture)
- [Translation Workflow](#-translation-workflow)
- [User Roles](#-user-roles)
- [Functional Modules](#-functional-modules)
- [Non-Functional Requirements](#-non-functional-requirements)
- [Security](#-security)
- [Installation](#-installation)
- [Usage](#-usage)
- [API Overview](#-api-overview)
- [Project Structure](#-project-structure)
- [Limitations](#-limitations)
- [Future Enhancements](#-future-enhancements)
- [Documentation](#-documentation)
- [Contributors](#-contributors)
- [License](#-license)

---

## 📌 Overview

**ConfencingPro** is a **browser-based multilingual video conferencing platform** that uses **Artificial Intelligence** to translate speech in real time.

It leverages:
- 🎥 **WebRTC** for real-time communication  
- 🌐 **MERN Stack** for scalable backend/frontend  
- 🤖 **AI APIs** for speech recognition, translation, and synthesis  

The system removes the need for human translators in meetings, enabling **seamless global communication**.

---

## 🎯 Objective

This project is developed as part of:

> **Experiment-1: Software Requirements Specification (SRS)**  
> Following **IEEE Std 830-1998**

The goal is to:
- Define complete system requirements  
- Build a scalable architecture  
- Ensure performance, security, and usability  

---

## ✨ Features

### 🎥 Core Features
- Real-time video conferencing
- Peer-to-peer communication using WebRTC
- Meeting room creation and joining

### 🌍 AI Features
- Speech-to-Text (STT)
- Real-time language translation
- Text-to-Speech (TTS)
- Bidirectional communication

### 🔐 Security Features
- JWT-based authentication
- End-to-end encryption (DTLS/SRTP)
- Secure HTTPS communication

### ⚡ Performance
- ≤ 2 seconds translation latency
- Supports 1000+ concurrent rooms
- Real-time streaming

---

## ⚙️ Tech Stack

### Frontend
- React.js  
- WebRTC APIs  
- Web Speech API  

### Backend
- Node.js  
- Express.js  

### Database
- MongoDB  

### Other Tools
- Socket.io (Signaling server)  
- JWT Authentication  
- STUN/TURN Servers  
- Cloud AI APIs  

---

## Deployment configuration

The Node.js backend requires Node.js 22.12 or newer. Install dependencies from
`backend/` and `frontend/confrencingpros/` separately; each directory has its own
package lock file.

### Backend

Copy `backend/.env.example` to `backend/.env` for local development. Set
`MONGODB_URI` to a reachable MongoDB connection string. When `FRONTEND_ORIGINS` is
unset outside production, the backend allows the local Vite origin
`http://localhost:5173`; set it to a comma-separated list of exact browser origins
if your frontend uses a different origin. In production, set `NODE_ENV=production`
and provide `FRONTEND_ORIGINS` explicitly, along with the hosting platform's `PORT`.
Start with `npm run dev` for nodemon or `npm start` from `backend/`. The backend
loads `backend/.env` relative to its entrypoint, so direct nodemon launches also
find the configuration file.
The server connects to MongoDB before listening; `GET /healthz` returns 200 when
ready and 503 otherwise. `GET /` returns basic service and endpoint information.
Accounts register and sign in with an email address and password. The backend
hashes passwords before storing them; email verification is not configured.

### Frontend

Copy `frontend/confrencingpros/.env.example` to `.env` in that directory. Set
`VITE_API_BASE_URL` to the backend API base URL ending in `/api/v1/users` and
`VITE_SOCKET_URL` to the backend origin. These Vite variables are embedded at
build time, so provide the production values before running `npm run build`.
The local Vite server proxies API and Socket.IO requests to `http://localhost:8000`
when those variables are unset.
`VITE_ICE_SERVERS` is a JSON array used for WebRTC; configure public STUN/TURN
services appropriate to your deployment and never put private credentials in
frontend variables. Only put secrets such as the MongoDB URI in the backend
`.env`; Vite `VITE_` variables are public in the browser bundle.

### Before going live

- Provision MongoDB, create a least-privilege database user, and allow the backend
  host to reach the database.
- Configure HTTPS and DNS for the frontend and backend; use HTTPS/WSS URLs for
  production frontend variables.
- Configure a TURN service if peer-to-peer calls must work across restrictive
  networks. No TURN service is provisioned by this repository.
- Rotate any credentials that were previously committed to the repository.
