# TikTok Clone (Full-Stack Mobile-First Web App)

A full-stack vertical short-video social app built and deployed completely from a smartphone using Node.js, Vanilla JavaScript, GitHub, and Render.

## Live Demo
- **App URL:** https:/tiktok-clone-qlb1.onrender.com



## Key Features
- **Vertical Swipe Video Feed:** Full-screen scroll-snap video player with tap-to-mute/unmute audio.
- **Interactive Engagement:** Real-time like counter and slide-up comment drawer with `@username` attribution.
- **Creator Profiles:** Tappable `@creator` handles that open a slide-up profile drawer showing total videos, total likes, and post history.
- **Custom User Handles:** Persistent `@username` switcher stored in `localStorage`.
- **REST API Backend:** Zero-dependency Node.js HTTP server (`GET /feed`, `/like`, `/comment`, `/upload`).

## Tech Stack
- **Backend:** Node.js (`node:http`)
- **Frontend:** HTML5, CSS3 (Scroll Snap), Vanilla JavaScript
- **Hosting & CI/CD:** GitHub + Render Auto-Deploy
