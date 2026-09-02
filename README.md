# CampusVerse AI+

A full-stack university ERP system with an AI-powered campus assistant. Built with a React frontend and a Flask backend that serves real data from CSV datasets.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, React Router v7, Recharts, Lucide React, Tailwind CSS v4 |
| Backend | Python 3, Flask 3, Flask-CORS |
| Data | CSV files (in-memory at runtime) |
| AI Assistant | Ollama (local LLM) with keyword-based fallback |
| Build Tool | Vite 8 |

---

## Project Structure

```
ERP-AI/
├── app.py                  # Flask backend — all API routes
├── requirements.txt        # Python dependencies
├── package.json            # Node dependencies
├── vite.config.js          # Vite config + API proxy
├── app.yml                 # Deployment config
├── Data sets/
│   └── Data sets/
│       ├── Library/        # Library CSV files
│       ├── attendance_120000.csv
│       ├── student_row.csv
│       ├── faculty_updated_with_research.csv
│       ├── departments.csv
│       ├── classroom.csv
│       ├── clubs.csv
│       ├── club_memberships.csv
│       ├── canteen_seat_monitoring.csv
│       ├── research_assistance_mapping.csv
│       └── VTU_2022_96_Timetables_Dataset_CORRECTED.csv
└── src/
    ├── api/client.js       # Centralised API client
    ├── context/AuthContext.jsx
    ├── components/         # Sidebars, Navbar, shared cards
    └── pages/
        ├── public/         # Home, About, Academics
        ├── auth/           # Login pages (Student, Faculty, Admin)
        ├── student/        # Full student portal
        ├── faculty/        # Full faculty portal
        ├── admin/          # Full admin portal
        └── campusverse/    # AI features
```

---

## Features

### Three Role Portals

**Student**
- Dashboard with attendance overview and CGPA
- Attendance per course with percentage tracking
- Internal Assessment marks (IA1, IA2, Assignment)
- Course outcomes
- Timetable
- Library seat availability and book transactions
- Canteen occupancy
- Clubs — browse and join
- Campus events
- Notifications

**Faculty**
- Dashboard with department stats
- Profile with professional details, courses, and research
- My Classes — course list with per-student attendance breakdown
- Attendance management — mark and update records
- Marks entry and editing
- Course outcomes management
- Student list filtered by department/section
- Research projects
- Timetable view
- Notifications

**Admin**
- Dashboard with system-wide analytics
- Full CRUD for Students, Faculty, Departments, Courses, Classrooms
- Attendance and Marks management
- Campus Occupancy — classrooms, library, canteen live view
- Library management — books, seats, transactions
- Canteen monitoring
- Clubs and Events management
- Research overview
- Notifications broadcast

### CampusVerse AI Suite
- **Genie Chat** — conversational AI assistant (Ollama LLM with keyword fallback). Answers questions about attendance, marks, classrooms, canteen, library, events, and timetable.
- **Digital Twin** — live campus map with building occupancy
- **Opportunity Matcher** — recommends hackathons, internships, research, and scholarships based on student profile
- **What-If Simulator** — predicts crowd levels, room demand, and resource utilisation
- **Campus Analytics** — charts for attendance trends, marks distribution, and occupancy history

---

## Getting Started

### Prerequisites

- Python 3.10+
- Node.js 18+
- (Optional) [Ollama](https://ollama.com) running locally with `llama3` for the AI chat

### 1. Clone the repo

```bash
git clone <repo-url>
cd ERP-AI
```

### 2. Backend setup

```bash
pip install -r requirements.txt
python app.py
```

The Flask server starts on `http://localhost:5000`.

### 3. Frontend setup

```bash
npm install
npm run dev
```

The Vite dev server starts on `http://localhost:5173`. All `/api` requests are proxied to Flask automatically.

### 4. (Optional) Enable AI Chat with Ollama

```bash
# Install Ollama from https://ollama.com, then:
ollama pull llama3
ollama serve
```

If Ollama is not running, the Genie Chat falls back to keyword-based responses automatically.

---

## Login Credentials

### Admin
| Field | Value |
|---|---|
| Email | `admin@campusverse.edu` |
| Password | `admin123` |

### Student
| Field | Value |
|---|---|
| USN | Any `student_id` from `student_row.csv` (e.g. `1DS22IS001`) |
| Date of Birth | Matching DOB from the CSV |

### Faculty
| Field | Value |
|---|---|
| Faculty ID | Any `faculty_id` from `faculty_updated_with_research.csv` (e.g. `19IS32`) |
| Date of Birth | Matching DOB from the CSV |

---

## API Overview

All endpoints are prefixed with `/api`. The backend returns `{ success: true, data: ... }` on success and `{ success: false, error: "..." }` on failure.

| Resource | Endpoints |
|---|---|
| Auth | `POST /auth/login` |
| Students | `GET/POST /students`, `GET/PUT/DELETE /students/:id`, `GET /students/:id/profile` |
| Faculty | `GET /faculty`, `GET/PUT /faculty/:id` |
| Courses | `GET /courses?faculty_id=&dept=&semester=` |
| Departments | `GET /departments`, `GET /departments/:id` |
| Classrooms | `GET /classrooms`, `GET /classrooms/available`, `PUT /classrooms/:id` |
| Timetable | `GET /timetable?dept=&semester=&section=&day=` |
| Attendance | `GET /attendance`, `GET /attendance/student/:sid`, `GET /attendance/course/:code`, `GET /attendance/below75`, `POST/PUT /attendance` |
| Marks | `GET /marks`, `GET /marks/student/:sid`, `GET /marks/course/:code`, `POST /marks`, `PUT /marks/:id` |
| Course Outcomes | `GET/POST /course-outcomes`, `PUT /course-outcomes/:id` |
| Library | `GET /library/books`, `GET /library/seats`, `GET /library/occupancy`, `GET /library/transactions` |
| Canteen | `GET /canteens`, `GET /canteens/tables`, `PUT /canteens/tables/:id` |
| Occupancy | `GET /occupancy`, `PUT /occupancy/:id` |
| Clubs | `GET /clubs`, `GET /clubs/:id`, `GET/POST /club-memberships` |
| Events | `GET/POST /events`, `PUT/DELETE /events/:id` |
| Research | `GET /research?faculty_id=` |
| Buildings | `GET /buildings`, `GET /buildings/:id` |
| Notifications | `GET /notifications`, `GET /notifications/user/:uid`, `POST /notifications`, `PUT/DELETE /notifications/:id` |
| Analytics | `GET /analytics/dashboard`, `GET /analytics/attendance`, `GET /analytics/occupancy` |
| Opportunities | `GET /opportunities`, `GET /opportunities/recommended/:sid` |
| Simulator | `POST /simulator/crowd`, `POST /simulator/room-demand`, `POST /simulator/resource-utilization` |
| Genie Chat | `POST /campusverse/chat` |
| Campus Map | `GET /campusverse/map` |
| Health | `GET /health` |

---

## Data Sources

All data is loaded from CSV files at startup into an in-memory store (`DB`). Writes (add/update/delete) are persisted back to the same CSV files immediately.

| File | Records |
|---|---|
| `student_row.csv` | Student profiles |
| `faculty_updated_with_research.csv` | Faculty profiles |
| `attendance_120000.csv` | 120,000 attendance records |
| `VTU_2022_96_Timetables_Dataset_CORRECTED.csv` | VTU timetable dataset |
| `departments.csv` | Department info |
| `classroom.csv` | Classroom inventory |
| `clubs.csv` / `club_memberships.csv` | Clubs and memberships |
| `canteen_seat_monitoring.csv` | Live canteen occupancy |
| `research_assistance_mapping.csv` | Faculty research projects |
| `Library/*.csv` | Books, seats, transactions, occupancy history |

Marks, events, notifications, and course outcomes are seeded at startup and persisted to `marks.csv`, `events.csv`, `notifications.csv`, and `course_outcomes.csv`.

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `FLASK_DEBUG` | `false` | Enable Flask debug mode |
| `FLASK_HOST` | `0.0.0.0` | Host to bind |
| `FLASK_PORT` | `5000` | Port to bind |
| `OLLAMA_URL` | `http://localhost:11434` | Ollama API base URL |
| `OLLAMA_MODEL` | `llama3` | Ollama model name |
| `DATABRICKS_APP_PORT` | — | Overrides `FLASK_PORT` when deploying on Databricks Apps |

---

## Scripts

```bash
# Backend
python app.py

# Frontend
npm run dev       # development server
npm run build     # production build
npm run preview   # preview production build
npm run lint      # ESLint
```
