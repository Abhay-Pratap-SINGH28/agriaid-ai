# AgriAid - PRD

## Problem Statement
Build a production-ready web application called AgriAid that helps farmers diagnose plant diseases using leaf images. Users upload a leaf photo → AI analyzes it → system detects crop and disease → generates a full diagnosis report.

## Architecture
- **Frontend**: React 19 + Tailwind CSS + Shadcn UI components
- **Backend**: FastAPI (Python) on port 8001
- **Database**: MongoDB (agriaid_db collection: diagnoses)
- **AI**: Google Gemini 2.5 Flash via emergentintegrations library (Emergent Universal Key)
- **Auth**: Guest-only, session tracked via localStorage UUID

## User Personas
- Farmers and agricultural workers in India and South Asia
- Mobile-first users with varying tech literacy
- Outdoor users needing high contrast and large touch targets

## Core Requirements (Static)
1. Image upload with drag-and-drop support
2. AI diagnosis using Gemini 2.5 Flash (vision model)
3. Full diagnosis report: crop name, disease name, confidence score, severity, description, chemical treatments, organic remedies, preventive measures, environmental conditions, urgency
4. History page with session-based filtering
5. 7 languages: English, Hindi, Punjabi, Tamil, Telugu, Marathi, Bengali
6. Dark mode toggle
7. Smooth CSS animations
8. Mobile-first design

## What's Been Implemented (Feb 2025)

### Backend (/app/backend/server.py)
- `POST /api/diagnose` - Accepts multipart image + session_id, processes with Pillow, sends to Gemini, stores in MongoDB
- `GET /api/history?session_id=` - Returns session-filtered diagnosis history
- `GET /api/diagnosis/{id}` - Fetch single diagnosis by ID
- `DELETE /api/history/{id}` - Delete a diagnosis
- Image compression to thumbnail (400x400) stored as base64 in MongoDB
- Robust JSON extraction from Gemini responses

### Frontend (/app/frontend/src/)
- **LandingPage**: Hero with field background image, how-it-works, features grid, CTA banner
- **DiagnosePage**: Drag-and-drop upload, image preview, loading progress steps, analyze button
- **ResultPage**: Full bento-grid report with confidence bar (Progress), severity/urgency badges, treatment lists
- **HistoryPage**: Grid of diagnosis cards with thumbnails, delete, view report
- **Navbar**: Sticky with language selector (DropdownMenu), dark mode toggle, mobile hamburger menu

### Design System
- Green/nature theme (primary: #166534 light, #22C55E dark)
- Fonts: Outfit (headings), Noto Sans (body + multilingual)
- CSS variables updated for green theme in both light/dark modes
- Animations: fadeInUp, fadeIn, scaleIn, scrollDot, stagger delays

## Prioritized Backlog

### P0 (Done)
- [x] AI diagnosis with Gemini 2.5 Flash
- [x] Full report display
- [x] Image upload with preview
- [x] History with session filtering
- [x] Dark mode
- [x] 7 languages
- [x] Mobile-first

### P1 (Next Phase)
- [ ] Share/download diagnosis report as PDF
- [ ] Offline support / PWA
- [ ] Compare two diagnoses side by side
- [ ] Crop-specific disease library browser

### P2 (Future)
- [ ] Push notifications for crop alerts
- [ ] Farmer community forum integration
- [ ] Geolocation-based disease outbreak map
- [ ] Bulk upload for field scanning
