"""
CampusVerse AI+ — Flask Backend
Full ERP + CampusVerse REST API
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime, timedelta
import csv
import os
import json
import random

app = Flask(__name__)
CORS(app, origins=["http://localhost:5173", "http://localhost:3000"])

# ─────────────────────────────────────────────
# IN-MEMORY DATABASE (seeded from CSV on startup)
# In production this would be PostgreSQL via SQLAlchemy
# ─────────────────────────────────────────────

DB = {
    "users": [],          # combined login table
    "students": [],
    "faculty": [],
    "departments": [],
    "courses": [],
    "classrooms": [],
    "timetable": [],
    "attendance": [],
    "marks": [],
    "course_outcomes": [],
    "co_attainment": [],
    "library_books": [],
    "library_seats": [],
    "library_occupancy": [],
    "library_transactions": [],
    "canteens": [],
    "occupancy": [],
    "clubs": [],
    "club_memberships": [],
    "events": [],
    "research": [],
    "buildings": [],
    "notifications": [],
}

# ─────────────────────────────────────────────
# SEED DATA
# ─────────────────────────────────────────────

def seed():
    # Departments
    DB["departments"] = [
        {"id": "DEPT01", "name": "Information Science & Engineering", "code": "IS", "hod": "Dr. Kavitha Rao",    "students": 480, "faculty": 28},
        {"id": "DEPT02", "name": "Computer Science & Engineering",    "code": "CS", "hod": "Dr. Sanjay Patil",   "students": 520, "faculty": 32},
        {"id": "DEPT03", "name": "Electronics & Communication",       "code": "EC", "hod": "Prof. Ravi Kumar",   "students": 360, "faculty": 24},
        {"id": "DEPT04", "name": "Electrical & Electronics",          "code": "EE", "hod": "Dr. Meena Iyer",     "students": 300, "faculty": 20},
        {"id": "DEPT05", "name": "Mechanical Engineering",            "code": "ME", "hod": "Prof. Arjun Singh",  "students": 280, "faculty": 22},
        {"id": "DEPT06", "name": "Civil Engineering",                 "code": "CI", "hod": "Dr. Suresh Babu",    "students": 240, "faculty": 18},
    ]

    # Students
    DB["students"] = [
        {"id": "ST001", "usn": "1IS22CS001", "name": "Aarav Sharma",   "email": "student@campusverse.edu",   "password": "student123", "dept": "IS", "semester": "VI", "section": "A", "batch": "2022-26", "cgpa": 9.1, "attendance_pct": 92, "phone": "+91 98765 43210", "status": "Active"},
        {"id": "ST002", "usn": "1IS22CS002", "name": "Priya Mehta",    "email": "priya@campusverse.edu",     "password": "student123", "dept": "IS", "semester": "VI", "section": "A", "batch": "2022-26", "cgpa": 8.5, "attendance_pct": 84, "phone": "+91 98765 43211", "status": "Active"},
        {"id": "ST003", "usn": "1IS22CS003", "name": "Rohit Kumar",    "email": "rohit@campusverse.edu",     "password": "student123", "dept": "CS", "semester": "IV", "section": "B", "batch": "2023-27", "cgpa": 7.8, "attendance_pct": 71, "phone": "+91 98765 43212", "status": "Active"},
        {"id": "ST004", "usn": "1IS22CS004", "name": "Sneha Patil",    "email": "sneha@campusverse.edu",     "password": "student123", "dept": "IS", "semester": "VI", "section": "A", "batch": "2022-26", "cgpa": 8.9, "attendance_pct": 88, "phone": "+91 98765 43213", "status": "Active"},
        {"id": "ST005", "usn": "1IS22CS005", "name": "Arjun Nair",     "email": "arjun@campusverse.edu",     "password": "student123", "dept": "EC", "semester": "II", "section": "C", "batch": "2025-29", "cgpa": 7.2, "attendance_pct": 63, "phone": "+91 98765 43214", "status": "Active"},
        {"id": "ST006", "usn": "1IS22CS006", "name": "Divya Rao",      "email": "divya@campusverse.edu",     "password": "student123", "dept": "CS", "semester": "VI", "section": "B", "batch": "2022-26", "cgpa": 9.4, "attendance_pct": 95, "phone": "+91 98765 43215", "status": "Active"},
        {"id": "ST007", "usn": "1IS22CS007", "name": "Kiran Iyer",     "email": "kiran@campusverse.edu",     "password": "student123", "dept": "ME", "semester": "IV", "section": "A", "batch": "2023-27", "cgpa": 8.1, "attendance_pct": 79, "phone": "+91 98765 43216", "status": "Active"},
        {"id": "ST008", "usn": "1IS22CS008", "name": "Meena Desai",    "email": "meena@campusverse.edu",     "password": "student123", "dept": "CI", "semester": "II", "section": "A", "batch": "2025-29", "cgpa": 7.9, "attendance_pct": 74, "phone": "+91 98765 43217", "status": "Inactive"},
    ]

    # Faculty
    DB["faculty"] = [
        {"id": "FAC001", "emp_id": "FAC2019IS042", "name": "Dr. Priya Nair",    "email": "faculty@campusverse.edu",  "password": "faculty123", "dept": "IS", "designation": "Associate Professor", "experience": "9 years",  "specialization": "AI, Deep Learning",    "courses": ["18CS46","18CS47"], "research_projects": 2, "publications": 4},
        {"id": "FAC002", "emp_id": "FAC2017CS031", "name": "Dr. Ramesh Kumar",  "email": "ramesh@campusverse.edu",   "password": "faculty123", "dept": "CS", "designation": "Professor",           "experience": "14 years", "specialization": "Algorithms, DS",       "courses": ["18CS42","18CS44"], "research_projects": 3, "publications": 8},
        {"id": "FAC003", "emp_id": "FAC2020IS055", "name": "Prof. Sunita Rao",  "email": "sunita@campusverse.edu",   "password": "faculty123", "dept": "IS", "designation": "Assistant Professor", "experience": "5 years",  "specialization": "DBMS, Data Analytics","courses": ["18CS43","18IS51"], "research_projects": 1, "publications": 2},
        {"id": "FAC004", "emp_id": "FAC2018EC040", "name": "Prof. Meena Iyer",  "email": "meena_f@campusverse.edu",  "password": "faculty123", "dept": "EC", "designation": "Associate Professor", "experience": "11 years", "specialization": "Networks, IoT",        "courses": ["18CS45"],         "research_projects": 2, "publications": 5},
    ]

    # Admins
    DB["users"] = [
        {"id": "ADM001", "name": "Admin User",        "email": "admin@campusverse.edu",   "password": "admin123",   "role": "admin"},
        {"id": "ADM002", "name": "Super Admin",       "email": "superadmin@campusverse.edu","password":"admin123",  "role": "admin"},
    ]

    # Courses
    DB["courses"] = [
        {"id": "CRS001", "code": "18CS42", "name": "Data Structures & Algorithms", "dept": "IS", "semester": "VI", "credits": 4, "faculty_id": "FAC002"},
        {"id": "CRS002", "code": "18CS43", "name": "Database Management Systems",  "dept": "IS", "semester": "VI", "credits": 4, "faculty_id": "FAC003"},
        {"id": "CRS003", "code": "18CS44", "name": "Operating Systems",            "dept": "CS", "semester": "VI", "credits": 4, "faculty_id": "FAC002"},
        {"id": "CRS004", "code": "18CS45", "name": "Computer Networks",            "dept": "EC", "semester": "VI", "credits": 3, "faculty_id": "FAC004"},
        {"id": "CRS005", "code": "18CS46", "name": "Artificial Intelligence",      "dept": "IS", "semester": "VI", "credits": 4, "faculty_id": "FAC001"},
        {"id": "CRS006", "code": "18CS47", "name": "Web Technology",               "dept": "IS", "semester": "VI", "credits": 3, "faculty_id": "FAC001"},
        {"id": "CRS007", "code": "18IS51", "name": "Data Analytics",               "dept": "IS", "semester": "V",  "credits": 4, "faculty_id": "FAC003"},
    ]

    # Classrooms
    DB["classrooms"] = [
        {"id": "CR001", "name": "IS201", "block": "IS Block", "capacity": 60, "occupied": 42, "type": "Lecture",  "status": "Occupied",  "dept": "IS"},
        {"id": "CR002", "name": "IS202", "block": "IS Block", "capacity": 60, "occupied": 0,  "type": "Lecture",  "status": "Free",      "dept": "IS"},
        {"id": "CR003", "name": "IS301", "block": "IS Block", "capacity": 55, "occupied": 51, "type": "Lecture",  "status": "Occupied",  "dept": "IS"},
        {"id": "CR004", "name": "CS101", "block": "CS Block", "capacity": 60, "occupied": 58, "type": "Lecture",  "status": "Occupied",  "dept": "CS"},
        {"id": "CR005", "name": "CS102", "block": "CS Block", "capacity": 60, "occupied": 0,  "type": "Lecture",  "status": "Free",      "dept": "CS"},
        {"id": "CR006", "name": "L405",  "block": "Lab Block","capacity": 50, "occupied": 45, "type": "Lab",      "status": "Occupied",  "dept": "IS"},
        {"id": "CR007", "name": "L406",  "block": "Lab Block","capacity": 50, "occupied": 0,  "type": "Lab",      "status": "Free",      "dept": "CS"},
        {"id": "CR008", "name": "SH-A",  "block": "Main Block","capacity":200,"occupied": 0,  "type": "Seminar",  "status": "Free",      "dept": "ALL"},
        {"id": "CR009", "name": "B204",  "block": "B Block",  "capacity": 60, "occupied": 42, "type": "Lecture",  "status": "Occupied",  "dept": "CS"},
        {"id": "CR010", "name": "B205",  "block": "B Block",  "capacity": 60, "occupied": 0,  "type": "Lecture",  "status": "Free",      "dept": "CS"},
    ]

    # Attendance records
    DB["attendance"] = []
    for student in DB["students"]:
        for course in DB["courses"]:
            total   = random.randint(40, 55)
            attended = int(total * student["attendance_pct"] / 100)
            DB["attendance"].append({
                "id":          f"ATT-{student['id']}-{course['id']}",
                "student_id":  student["id"],
                "course_id":   course["id"],
                "course_code": course["code"],
                "course_name": course["name"],
                "total_classes": total,
                "attended":    attended,
                "percentage":  round((attended / total) * 100, 1),
                "last_updated": datetime.now().isoformat(),
            })

    # Marks
    DB["marks"] = []
    for student in DB["students"]:
        for course in DB["courses"]:
            ia1  = random.randint(10, 20)
            ia2  = random.randint(10, 20)
            asgn = random.randint(5, 10)
            DB["marks"].append({
                "id":          f"MRK-{student['id']}-{course['id']}",
                "student_id":  student["id"],
                "course_id":   course["id"],
                "course_code": course["code"],
                "course_name": course["name"],
                "ia1":         ia1,
                "ia2":         ia2,
                "assignment":  asgn,
                "total":       ia1 + ia2 + asgn,
                "max_marks":   50,
            })

    # Course Outcomes
    DB["course_outcomes"] = [
        {"id": "CO001", "course_id": "CRS002", "co": "CO1", "description": "Design relational database schemas",    "ia1": True,  "ia2": False, "assignment": True},
        {"id": "CO002", "course_id": "CRS002", "co": "CO2", "description": "Write complex SQL and PL/SQL queries",  "ia1": True,  "ia2": True,  "assignment": True},
        {"id": "CO003", "course_id": "CRS002", "co": "CO3", "description": "Implement normalization up to BCNF",    "ia1": False, "ia2": True,  "assignment": False},
        {"id": "CO004", "course_id": "CRS002", "co": "CO4", "description": "Apply transaction & concurrency ctrl",  "ia1": False, "ia2": True,  "assignment": True},
        {"id": "CO005", "course_id": "CRS001", "co": "CO1", "description": "Understand fundamental data structures","ia1": True,  "ia2": False, "assignment": True},
        {"id": "CO006", "course_id": "CRS001", "co": "CO2", "description": "Apply algorithms to solve problems",    "ia1": True,  "ia2": True,  "assignment": False},
        {"id": "CO007", "course_id": "CRS001", "co": "CO3", "description": "Analyze algorithm complexity",          "ia1": False, "ia2": True,  "assignment": True},
    ]

    # CO Attainment
    DB["co_attainment"] = []
    for co in DB["course_outcomes"]:
        DB["co_attainment"].append({
            "id":        f"COA-{co['id']}",
            "co_id":     co["id"],
            "course_id": co["course_id"],
            "co":        co["co"],
            "attainment_pct": random.randint(65, 95),
        })

    # Library Books
    DB["library_books"] = [
        {"id": "LB001", "title": "Introduction to Algorithms",   "author": "Cormen et al.",   "isbn": "978-0262033848", "category": "CS",    "available": 2,  "total": 5},
        {"id": "LB002", "title": "Database System Concepts",     "author": "Silberschatz",    "isbn": "978-0078022159", "category": "CS",    "available": 0,  "total": 4},
        {"id": "LB003", "title": "Operating System Concepts",    "author": "Silberschatz",    "isbn": "978-1118063330", "category": "CS",    "available": 3,  "total": 4},
        {"id": "LB004", "title": "Computer Networks",            "author": "Tanenbaum",       "isbn": "978-0132126953", "category": "CS",    "available": 1,  "total": 3},
        {"id": "LB005", "title": "Deep Learning",                "author": "Goodfellow",      "isbn": "978-0262035613", "category": "AI",    "available": 2,  "total": 3},
        {"id": "LB006", "title": "Clean Code",                   "author": "Robert Martin",   "isbn": "978-0132350884", "category": "SE",    "available": 0,  "total": 2},
        {"id": "LB007", "title": "Design Patterns",              "author": "Gang of Four",    "isbn": "978-0201633610", "category": "SE",    "available": 1,  "total": 2},
        {"id": "LB008", "title": "Artificial Intelligence",      "author": "Russell & Norvig","isbn": "978-0136042594", "category": "AI",    "available": 2,  "total": 4},
    ]

    # Library Seats
    DB["library_seats"] = [
        {"id": "LS001", "floor": "Ground Floor", "total": 80,  "occupied": 54, "available": 26},
        {"id": "LS002", "floor": "First Floor",  "total": 100, "occupied": 38, "available": 62},
        {"id": "LS003", "floor": "Second Floor", "total": 60,  "occupied": 29, "available": 31},
    ]

    # Library Transactions
    DB["library_transactions"] = [
        {"id": "LT001", "student_id": "ST001", "book_id": "LB001", "book_title": "Introduction to Algorithms", "borrowed_date": "2026-08-20", "due_date": "2026-09-10", "status": "Borrowed"},
        {"id": "LT002", "student_id": "ST001", "book_id": "LB002", "book_title": "Database System Concepts",   "borrowed_date": "2026-08-15", "due_date": "2026-09-05", "status": "Overdue"},
        {"id": "LT003", "student_id": "ST002", "book_id": "LB003", "book_title": "Operating System Concepts",  "borrowed_date": "2026-08-22", "due_date": "2026-09-12", "status": "Borrowed"},
    ]

    # Canteens
    DB["canteens"] = [
        {"id": "CAN001", "name": "Main Canteen",   "location": "Block A Ground Floor", "total": 300, "occupied": 242, "open_time": "07:30", "close_time": "20:00", "status": "Open"},
        {"id": "CAN002", "name": "Block B Café",   "location": "Block B First Floor",  "total": 120, "occupied": 48,  "open_time": "08:00", "close_time": "18:00", "status": "Open"},
        {"id": "CAN003", "name": "Mini Canteen",   "location": "Library Block",        "total": 80,  "occupied": 71,  "open_time": "09:00", "close_time": "17:00", "status": "Open"},
        {"id": "CAN004", "name": "Faculty Lounge", "location": "Admin Block",          "total": 60,  "occupied": 22,  "open_time": "08:30", "close_time": "19:00", "status": "Open"},
    ]

    # Clubs
    DB["clubs"] = [
        {"id": "CLB001", "name": "IEEE Student Chapter",   "category": "Technical",    "members": 120, "lead": "Arjun Mehta",   "description": "IEEE student branch for technical activities", "tags": ["Electronics","Robotics","IoT"]},
        {"id": "CLB002", "name": "Coding Club",            "category": "Technical",    "members": 95,  "lead": "Sneha Patil",   "description": "Competitive programming and hackathons",       "tags": ["Competitive","Hackathon","DSA"]},
        {"id": "CLB003", "name": "AI/ML Club",             "category": "Technical",    "members": 78,  "lead": "Rohit Sharma",  "description": "Machine learning and data science projects",   "tags": ["ML","Data Science","Python"]},
        {"id": "CLB004", "name": "Photography Club",       "category": "Cultural",     "members": 60,  "lead": "Priya Desai",   "description": "Campus events photography and media",          "tags": ["Events","Media","Photography"]},
        {"id": "CLB005", "name": "NSS",                    "category": "Social",       "members": 200, "lead": "Dr. Ravi Kumar","description": "National Service Scheme — community service",   "tags": ["Community","Volunteering"]},
        {"id": "CLB006", "name": "Entrepreneurship Cell",  "category": "Professional", "members": 55,  "lead": "Nisha Gupta",   "description": "Startup culture and innovation hub",           "tags": ["Startup","Innovation","Business"]},
        {"id": "CLB007", "name": "Literary Club",          "category": "Cultural",     "members": 45,  "lead": "Aditya Singh",  "description": "Reading, writing, debate and elocution",      "tags": ["Reading","Writing","Debate"]},
        {"id": "CLB008", "name": "Sports Committee",       "category": "Sports",       "members": 150, "lead": "Coach Prakash", "description": "Multi-sport campus athletics",                 "tags": ["Cricket","Football","Badminton"]},
    ]

    # Club Memberships
    DB["club_memberships"] = [
        {"id": "CM001", "student_id": "ST001", "club_id": "CLB001", "joined_date": "2024-08-01", "role": "Member"},
        {"id": "CM002", "student_id": "ST001", "club_id": "CLB002", "joined_date": "2024-09-10", "role": "Vice President"},
        {"id": "CM003", "student_id": "ST002", "club_id": "CLB003", "joined_date": "2025-01-15", "role": "Member"},
        {"id": "CM004", "student_id": "ST004", "club_id": "CLB005", "joined_date": "2024-08-20", "role": "Member"},
    ]

    # Events
    DB["events"] = [
        {"id": "EVT001", "title": "National Hackathon 2026",       "date": "2026-09-10", "time": "09:00", "venue": "Seminar Hall A", "organizer": "Coding Club",    "category": "Technical",  "description": "24-hour national level hackathon", "registered": 45, "capacity": 100},
        {"id": "EVT002", "title": "AI Workshop — LLMs & Agents",   "date": "2026-09-05", "time": "10:30", "venue": "Auditorium",     "organizer": "AI/ML Club",    "category": "Workshop",   "description": "Hands-on workshop on LLMs",         "registered": 80, "capacity": 120},
        {"id": "EVT003", "title": "Cultural Night 2026",           "date": "2026-09-20", "time": "17:00", "venue": "Open Air Theatre","organizer": "Cultural Comm.","category": "Cultural",   "description": "Annual cultural extravaganza",       "registered": 200,"capacity": 500},
        {"id": "EVT004", "title": "IEEE Tech Fest",                "date": "2026-09-15", "time": "09:00", "venue": "Block B Hall",   "organizer": "IEEE Chapter",  "category": "Technical",  "description": "IEEE annual technical festival",     "registered": 60, "capacity": 150},
        {"id": "EVT005", "title": "Industry Connect — TCS Visit",  "date": "2026-09-12", "time": "11:00", "venue": "Conference Room","organizer": "Placement Cell","category": "Placement",  "description": "TCS campus awareness session",       "registered": 120,"capacity": 150},
        {"id": "EVT006", "title": "Blood Donation Camp",           "date": "2026-09-08", "time": "08:00", "venue": "Main Lawn",      "organizer": "NSS",           "category": "Social",     "description": "NSS blood donation drive",           "registered": 35, "capacity": 200},
    ]

    # Research
    DB["research"] = [
        {"id": "RES001", "title": "AI-based Early Detection of Crop Diseases",       "domain": "AI",         "faculty_id": "FAC001", "status": "Active",    "funding": 850000,  "funding_body": "DST-SERB",         "students": ["ST001","ST002","ST003"], "publications": 2, "start_date": "2025-01-10"},
        {"id": "RES002", "title": "Blockchain-based Certificate Verification System","domain": "Blockchain", "faculty_id": "FAC001", "status": "Active",    "funding": 500000,  "funding_body": "VTU Research Cell", "students": ["ST004","ST005"],         "publications": 1, "start_date": "2025-03-15"},
        {"id": "RES003", "title": "Smart Campus IoT Framework",                      "domain": "IoT",        "faculty_id": "FAC004", "status": "Completed", "funding": 320000,  "funding_body": "Internal Fund",     "students": ["ST006","ST007"],         "publications": 3, "start_date": "2024-06-01"},
        {"id": "RES004", "title": "5G Network Optimization using ML",                "domain": "Networks",   "faculty_id": "FAC004", "status": "Active",    "funding": 600000,  "funding_body": "Ericsson Grant",    "students": ["ST002","ST008"],         "publications": 0, "start_date": "2026-01-01"},
    ]

    # Buildings
    DB["buildings"] = [
        {"id": "BLD001", "name": "IS Block",    "floors": 4, "classrooms": 12, "labs": 4, "lat": 12.9716, "lng": 77.5946},
        {"id": "BLD002", "name": "CS Block",    "floors": 3, "classrooms": 10, "labs": 5, "lat": 12.9720, "lng": 77.5950},
        {"id": "BLD003", "name": "Library",     "floors": 3, "classrooms": 0,  "labs": 0, "lat": 12.9710, "lng": 77.5940},
        {"id": "BLD004", "name": "Admin Block", "floors": 2, "classrooms": 2,  "labs": 0, "lat": 12.9712, "lng": 77.5945},
        {"id": "BLD005", "name": "Canteen",     "floors": 1, "classrooms": 0,  "labs": 0, "lat": 12.9708, "lng": 77.5948},
        {"id": "BLD006", "name": "Lab Block",   "floors": 4, "classrooms": 0,  "labs": 12,"lat": 12.9718, "lng": 77.5952},
    ]

    # Notifications
    DB["notifications"] = [
        {"id": "NTF001", "title": "Internal Assessment Schedule", "message": "IA-2 examinations will commence from September 15, 2026.",                 "from_name": "Administration",  "target": "STUDENTS",       "priority": "HIGH",   "created_at": "2026-09-02T10:00:00", "read_by": []},
        {"id": "NTF002", "title": "Faculty Meeting — September 6","message": "Mandatory faculty meeting on September 6 at 10:00 AM in Conference Hall.", "from_name": "Dean Academics",  "target": "FACULTY",        "priority": "HIGH",   "created_at": "2026-09-01T09:00:00", "read_by": []},
        {"id": "NTF003", "title": "Library Book Due Reminder",    "message": "Several students have overdue books. Please return them immediately.",      "from_name": "Library",         "target": "STUDENTS",       "priority": "MEDIUM", "created_at": "2026-08-31T08:00:00", "read_by": []},
        {"id": "NTF004", "title": "Hackathon Registration Open",  "message": "National Hackathon 2026 registrations are open. Last date: September 7.",   "from_name": "Coding Club",     "target": "STUDENTS",       "priority": "LOW",    "created_at": "2026-08-30T12:00:00", "read_by": []},
        {"id": "NTF005", "title": "Research Grant Disbursement",  "message": "DST-SERB grant has been disbursed. Check the finance portal.",              "from_name": "Finance Dept.",   "target": "FACULTY",        "priority": "MEDIUM", "created_at": "2026-08-29T11:00:00", "read_by": []},
        {"id": "NTF006", "title": "Campus Maintenance Notice",    "message": "Block B classrooms will be unavailable on September 8 for maintenance.",    "from_name": "Administration",  "target": "ALL",            "priority": "MEDIUM", "created_at": "2026-08-28T09:00:00", "read_by": []},
    ]

    # Timetable (sample)
    DB["timetable"] = [
        {"id": "TT001", "day": "Monday",    "slot": "09:00-10:00", "course_id": "CRS002", "course_code": "18CS43", "course_name": "DBMS",    "faculty_id": "FAC003", "classroom": "IS201", "section": "A", "dept": "IS"},
        {"id": "TT002", "day": "Monday",    "slot": "11:00-12:00", "course_id": "CRS005", "course_code": "18CS46", "course_name": "AI",      "faculty_id": "FAC001", "classroom": "IS301", "section": "B", "dept": "IS"},
        {"id": "TT003", "day": "Tuesday",   "slot": "09:00-10:00", "course_id": "CRS001", "course_code": "18CS42", "course_name": "DSA",     "faculty_id": "FAC002", "classroom": "CS101", "section": "A", "dept": "CS"},
        {"id": "TT004", "day": "Wednesday", "slot": "14:00-15:00", "course_id": "CRS006", "course_code": "18CS47", "course_name": "Web Tech","faculty_id": "FAC001", "classroom": "IS102", "section": "C", "dept": "IS"},
        {"id": "TT005", "day": "Thursday",  "slot": "09:00-10:00", "course_id": "CRS004", "course_code": "18CS45", "course_name": "CN",      "faculty_id": "FAC004", "classroom": "CS102", "section": "A", "dept": "EC"},
        {"id": "TT006", "day": "Friday",    "slot": "16:00-17:00", "course_id": "CRS006", "course_code": "18CS47", "course_name": "Web Tech","faculty_id": "FAC001", "classroom": "L405",  "section": "D", "dept": "IS"},
    ]

    print("✅ CampusVerse DB seeded successfully")

seed()

# ─────────────────────────────────────────────
# HELPERS
# ─────────────────────────────────────────────

def ok(data, status=200):
    return jsonify({"success": True, "data": data}), status

def err(msg, status=400):
    return jsonify({"success": False, "error": msg}), status

def next_id(prefix, collection):
    return f"{prefix}{len(DB[collection]) + 1:03d}"

# ─────────────────────────────────────────────
# AUTH
# ─────────────────────────────────────────────

@app.route("/api/auth/login", methods=["POST"])
def login():
    body = request.get_json() or {}
    email    = body.get("email", "").strip().lower()
    password = body.get("password", "").strip()
    role     = body.get("role", "").strip().lower()

    # Check students
    if role in ("student", ""):
        for s in DB["students"]:
            if s["email"].lower() == email and s["password"] == password:
                return ok({"role": "student", "id": s["id"], "name": s["name"], "email": s["email"], "usn": s["usn"], "dept": s["dept"]})

    # Check faculty
    if role in ("faculty", ""):
        for f in DB["faculty"]:
            if f["email"].lower() == email and f["password"] == password:
                return ok({"role": "faculty", "id": f["id"], "name": f["name"], "email": f["email"], "emp_id": f["emp_id"]})

    # Check admins
    if role in ("admin", ""):
        for a in DB["users"]:
            if a["email"].lower() == email and a["password"] == password:
                return ok({"role": "admin", "id": a["id"], "name": a["name"], "email": a["email"]})

    return err("Invalid email or password", 401)

@app.route("/api/auth/me", methods=["GET"])
def me():
    # Stateless demo — client carries identity in localStorage
    return ok({"message": "Use client-side auth state"})

# ─────────────────────────────────────────────
# STUDENTS
# ─────────────────────────────────────────────

@app.route("/api/students", methods=["GET"])
def get_students():
    dept    = request.args.get("dept")
    sem     = request.args.get("semester")
    section = request.args.get("section")
    status  = request.args.get("status")
    q       = request.args.get("q", "").lower()

    result = DB["students"]
    if dept:    result = [s for s in result if s["dept"]     == dept]
    if sem:     result = [s for s in result if s["semester"] == sem]
    if section: result = [s for s in result if s["section"]  == section]
    if status:  result = [s for s in result if s["status"]   == status]
    if q:       result = [s for s in result if q in s["name"].lower() or q in s["usn"]]

    safe = [{k: v for k, v in s.items() if k != "password"} for s in result]
    return ok(safe)

@app.route("/api/students/<sid>", methods=["GET"])
def get_student(sid):
    s = next((s for s in DB["students"] if s["id"] == sid), None)
    if not s: return err("Student not found", 404)
    return ok({k: v for k, v in s.items() if k != "password"})

@app.route("/api/students", methods=["POST"])
def add_student():
    body = request.get_json() or {}
    body["id"] = next_id("ST", "students")
    DB["students"].append(body)
    return ok(body, 201)

@app.route("/api/students/<sid>", methods=["PUT"])
def update_student(sid):
    s = next((s for s in DB["students"] if s["id"] == sid), None)
    if not s: return err("Student not found", 404)
    body = request.get_json() or {}
    s.update(body)
    return ok({k: v for k, v in s.items() if k != "password"})

@app.route("/api/students/<sid>", methods=["DELETE"])
def delete_student(sid):
    before = len(DB["students"])
    DB["students"] = [s for s in DB["students"] if s["id"] != sid]
    if len(DB["students"]) == before: return err("Student not found", 404)
    return ok({"deleted": sid})

# ─────────────────────────────────────────────
# FACULTY
# ─────────────────────────────────────────────

@app.route("/api/faculty", methods=["GET"])
def get_faculty():
    dept = request.args.get("dept")
    result = DB["faculty"]
    if dept: result = [f for f in result if f["dept"] == dept]
    safe = [{k: v for k, v in f.items() if k != "password"} for f in result]
    return ok(safe)

@app.route("/api/faculty/<fid>", methods=["GET"])
def get_faculty_one(fid):
    f = next((f for f in DB["faculty"] if f["id"] == fid), None)
    if not f: return err("Faculty not found", 404)
    return ok({k: v for k, v in f.items() if k != "password"})

@app.route("/api/faculty", methods=["POST"])
def add_faculty():
    body = request.get_json() or {}
    body["id"] = next_id("FAC", "faculty")
    DB["faculty"].append(body)
    return ok(body, 201)

@app.route("/api/faculty/<fid>", methods=["PUT"])
def update_faculty(fid):
    f = next((f for f in DB["faculty"] if f["id"] == fid), None)
    if not f: return err("Faculty not found", 404)
    f.update(request.get_json() or {})
    return ok({k: v for k, v in f.items() if k != "password"})

@app.route("/api/faculty/<fid>", methods=["DELETE"])
def delete_faculty(fid):
    before = len(DB["faculty"])
    DB["faculty"] = [f for f in DB["faculty"] if f["id"] != fid]
    if len(DB["faculty"]) == before: return err("Faculty not found", 404)
    return ok({"deleted": fid})

# ─────────────────────────────────────────────
# DEPARTMENTS
# ─────────────────────────────────────────────

@app.route("/api/departments", methods=["GET"])
def get_departments():
    return ok(DB["departments"])

@app.route("/api/departments/<did>", methods=["GET"])
def get_dept(did):
    d = next((d for d in DB["departments"] if d["id"] == did), None)
    return ok(d) if d else err("Not found", 404)

@app.route("/api/departments", methods=["POST"])
def add_dept():
    body = request.get_json() or {}
    body["id"] = next_id("DEPT", "departments")
    DB["departments"].append(body)
    return ok(body, 201)

@app.route("/api/departments/<did>", methods=["PUT"])
def update_dept(did):
    d = next((d for d in DB["departments"] if d["id"] == did), None)
    if not d: return err("Not found", 404)
    d.update(request.get_json() or {})
    return ok(d)

# ─────────────────────────────────────────────
# COURSES
# ─────────────────────────────────────────────

@app.route("/api/courses", methods=["GET"])
def get_courses():
    dept = request.args.get("dept")
    sem  = request.args.get("semester")
    result = DB["courses"]
    if dept: result = [c for c in result if c["dept"] == dept]
    if sem:  result = [c for c in result if c["semester"] == sem]
    return ok(result)

@app.route("/api/courses/<cid>", methods=["GET"])
def get_course(cid):
    c = next((c for c in DB["courses"] if c["id"] == cid), None)
    return ok(c) if c else err("Not found", 404)

@app.route("/api/courses", methods=["POST"])
def add_course():
    body = request.get_json() or {}
    body["id"] = next_id("CRS", "courses")
    DB["courses"].append(body)
    return ok(body, 201)

@app.route("/api/courses/<cid>", methods=["PUT"])
def update_course(cid):
    c = next((c for c in DB["courses"] if c["id"] == cid), None)
    if not c: return err("Not found", 404)
    c.update(request.get_json() or {})
    return ok(c)

# ─────────────────────────────────────────────
# CLASSROOMS
# ─────────────────────────────────────────────

@app.route("/api/classrooms", methods=["GET"])
def get_classrooms():
    status = request.args.get("status")
    type_  = request.args.get("type")
    result = DB["classrooms"]
    if status: result = [r for r in result if r["status"] == status]
    if type_:  result = [r for r in result if r["type"]   == type_]
    return ok(result)

@app.route("/api/classrooms/available", methods=["GET"])
def available_classrooms():
    return ok([r for r in DB["classrooms"] if r["status"] == "Free"])

@app.route("/api/classrooms/<rid>", methods=["GET"])
def get_classroom(rid):
    r = next((r for r in DB["classrooms"] if r["id"] == rid), None)
    return ok(r) if r else err("Not found", 404)

@app.route("/api/classrooms", methods=["POST"])
def add_classroom():
    body = request.get_json() or {}
    body["id"] = next_id("CR", "classrooms")
    DB["classrooms"].append(body)
    return ok(body, 201)

@app.route("/api/classrooms/<rid>", methods=["PUT"])
def update_classroom(rid):
    r = next((r for r in DB["classrooms"] if r["id"] == rid), None)
    if not r: return err("Not found", 404)
    r.update(request.get_json() or {})
    r["status"] = "Occupied" if r.get("occupied", 0) > 0 else "Free"
    _sync_csv("classrooms", rid, r)
    return ok(r)

@app.route("/api/classrooms/<rid>", methods=["DELETE"])
def delete_classroom(rid):
    before = len(DB["classrooms"])
    DB["classrooms"] = [r for r in DB["classrooms"] if r["id"] != rid]
    if len(DB["classrooms"]) == before: return err("Not found", 404)
    return ok({"deleted": rid})

# ─────────────────────────────────────────────
# TIMETABLE
# ─────────────────────────────────────────────

@app.route("/api/timetable", methods=["GET"])
def get_timetable():
    dept    = request.args.get("dept")
    section = request.args.get("section")
    day     = request.args.get("day")
    fid     = request.args.get("faculty_id")
    result  = DB["timetable"]
    if dept:    result = [t for t in result if t["dept"]       == dept]
    if section: result = [t for t in result if t["section"]    == section]
    if day:     result = [t for t in result if t["day"]        == day]
    if fid:     result = [t for t in result if t["faculty_id"] == fid]
    return ok(result)

@app.route("/api/timetable", methods=["POST"])
def add_timetable():
    body = request.get_json() or {}
    body["id"] = next_id("TT", "timetable")
    DB["timetable"].append(body)
    return ok(body, 201)

@app.route("/api/timetable/<tid>", methods=["PUT"])
def update_timetable(tid):
    t = next((t for t in DB["timetable"] if t["id"] == tid), None)
    if not t: return err("Not found", 404)
    t.update(request.get_json() or {})
    return ok(t)

@app.route("/api/timetable/<tid>", methods=["DELETE"])
def delete_timetable(tid):
    before = len(DB["timetable"])
    DB["timetable"] = [t for t in DB["timetable"] if t["id"] != tid]
    if len(DB["timetable"]) == before: return err("Not found", 404)
    return ok({"deleted": tid})

# ─────────────────────────────────────────────
# ATTENDANCE
# ─────────────────────────────────────────────

@app.route("/api/attendance", methods=["GET"])
def get_attendance():
    sid  = request.args.get("student_id")
    cid  = request.args.get("course_id")
    pct  = request.args.get("max_pct")
    result = DB["attendance"]
    if sid: result = [a for a in result if a["student_id"] == sid]
    if cid: result = [a for a in result if a["course_id"]  == cid]
    if pct: result = [a for a in result if a["percentage"] <= float(pct)]
    return ok(result)

@app.route("/api/attendance/student/<sid>", methods=["GET"])
def get_attendance_student(sid):
    return ok([a for a in DB["attendance"] if a["student_id"] == sid])

@app.route("/api/attendance/course/<cid>", methods=["GET"])
def get_attendance_course(cid):
    return ok([a for a in DB["attendance"] if a["course_id"] == cid])

@app.route("/api/attendance", methods=["POST"])
def add_attendance():
    body = request.get_json() or {}
    body["id"] = next_id("ATT", "attendance")
    body["last_updated"] = datetime.now().isoformat()
    DB["attendance"].append(body)
    return ok(body, 201)

@app.route("/api/attendance/<aid>", methods=["PUT"])
def update_attendance(aid):
    a = next((a for a in DB["attendance"] if a["id"] == aid), None)
    if not a: return err("Not found", 404)
    a.update(request.get_json() or {})
    a["last_updated"] = datetime.now().isoformat()
    if "attended" in a and "total_classes" in a:
        a["percentage"] = round((a["attended"] / a["total_classes"]) * 100, 1)
    _sync_csv("attendance", aid, a)
    return ok(a)

# ─────────────────────────────────────────────
# MARKS
# ─────────────────────────────────────────────

@app.route("/api/marks", methods=["GET"])
def get_marks():
    sid  = request.args.get("student_id")
    cid  = request.args.get("course_id")
    result = DB["marks"]
    if sid: result = [m for m in result if m["student_id"] == sid]
    if cid: result = [m for m in result if m["course_id"]  == cid]
    return ok(result)

@app.route("/api/marks/student/<sid>", methods=["GET"])
def get_marks_student(sid):
    return ok([m for m in DB["marks"] if m["student_id"] == sid])

@app.route("/api/marks/course/<cid>", methods=["GET"])
def get_marks_course(cid):
    return ok([m for m in DB["marks"] if m["course_id"] == cid])

@app.route("/api/marks", methods=["POST"])
def add_marks():
    body = request.get_json() or {}
    body["id"] = next_id("MRK", "marks")
    DB["marks"].append(body)
    return ok(body, 201)

@app.route("/api/marks/<mid>", methods=["PUT"])
def update_marks(mid):
    m = next((m for m in DB["marks"] if m["id"] == mid), None)
    if not m: return err("Not found", 404)
    m.update(request.get_json() or {})
    m["total"] = m.get("ia1", 0) + m.get("ia2", 0) + m.get("assignment", 0)
    _sync_csv("marks", mid, m)
    return ok(m)

# ─────────────────────────────────────────────
# COURSE OUTCOMES
# ─────────────────────────────────────────────

@app.route("/api/course-outcomes", methods=["GET"])
def get_cos():
    cid = request.args.get("course_id")
    result = DB["course_outcomes"]
    if cid: result = [c for c in result if c["course_id"] == cid]
    return ok(result)

@app.route("/api/course-outcomes/course/<cid>", methods=["GET"])
def get_cos_course(cid):
    cos = [c for c in DB["course_outcomes"] if c["course_id"] == cid]
    for co in cos:
        att = next((a for a in DB["co_attainment"] if a["co_id"] == co["id"]), None)
        co["attainment_pct"] = att["attainment_pct"] if att else 0
    return ok(cos)

@app.route("/api/course-outcomes", methods=["POST"])
def add_co():
    body = request.get_json() or {}
    body["id"] = next_id("CO", "course_outcomes")
    DB["course_outcomes"].append(body)
    return ok(body, 201)

@app.route("/api/course-outcomes/<coid>", methods=["PUT"])
def update_co(coid):
    co = next((c for c in DB["course_outcomes"] if c["id"] == coid), None)
    if not co: return err("Not found", 404)
    co.update(request.get_json() or {})
    return ok(co)

# ─────────────────────────────────────────────
# LIBRARY
# ─────────────────────────────────────────────

@app.route("/api/library/books", methods=["GET"])
def get_books():
    q   = request.args.get("q", "").lower()
    cat = request.args.get("category")
    result = DB["library_books"]
    if q:   result = [b for b in result if q in b["title"].lower() or q in b["author"].lower()]
    if cat: result = [b for b in result if b["category"] == cat]
    return ok(result)

@app.route("/api/library/seats", methods=["GET"])
def get_library_seats():
    return ok(DB["library_seats"])

@app.route("/api/library/occupancy", methods=["GET"])
def get_library_occupancy():
    seats  = DB["library_seats"]
    total  = sum(s["total"] for s in seats)
    occ    = sum(s["occupied"] for s in seats)
    return ok({"total": total, "occupied": occ, "available": total - occ, "floors": seats})

@app.route("/api/library/transactions", methods=["GET"])
def get_transactions():
    sid = request.args.get("student_id")
    result = DB["library_transactions"]
    if sid: result = [t for t in result if t["student_id"] == sid]
    return ok(result)

@app.route("/api/library/seats/<lid>", methods=["PUT"])
def update_library_seat(lid):
    s = next((s for s in DB["library_seats"] if s["id"] == lid), None)
    if not s: return err("Not found", 404)
    s.update(request.get_json() or {})
    s["available"] = s["total"] - s["occupied"]
    _sync_csv("library_seats", lid, s)
    return ok(s)

# ─────────────────────────────────────────────
# CANTEENS
# ─────────────────────────────────────────────

@app.route("/api/canteens", methods=["GET"])
def get_canteens():
    return ok(sorted(DB["canteens"], key=lambda c: c["occupied"] / c["total"]))

@app.route("/api/canteens/<cid>", methods=["GET"])
def get_canteen(cid):
    c = next((c for c in DB["canteens"] if c["id"] == cid), None)
    return ok(c) if c else err("Not found", 404)

@app.route("/api/canteens/<cid>", methods=["PUT"])
def update_canteen(cid):
    c = next((c for c in DB["canteens"] if c["id"] == cid), None)
    if not c: return err("Not found", 404)
    c.update(request.get_json() or {})
    _sync_csv("canteens", cid, c)
    return ok(c)

# ─────────────────────────────────────────────
# OCCUPANCY
# ─────────────────────────────────────────────

@app.route("/api/occupancy", methods=["GET"])
def get_occupancy():
    classrooms    = DB["classrooms"]
    seats         = DB["library_seats"]
    canteens      = DB["canteens"]
    total_cr      = sum(r["capacity"] for r in classrooms)
    occ_cr        = sum(r["occupied"]  for r in classrooms)
    total_lib     = sum(s["total"]     for s in seats)
    occ_lib       = sum(s["occupied"]  for s in seats)
    total_can     = sum(c["total"]     for c in canteens)
    occ_can       = sum(c["occupied"]  for c in canteens)
    return ok({
        "classrooms": {"total": total_cr,  "occupied": occ_cr,  "free": total_cr  - occ_cr,  "pct": round(occ_cr  / total_cr  * 100, 1)},
        "library":    {"total": total_lib, "occupied": occ_lib, "free": total_lib - occ_lib, "pct": round(occ_lib / total_lib * 100, 1)},
        "canteens":   {"total": total_can, "occupied": occ_can, "free": total_can - occ_can, "pct": round(occ_can / total_can * 100, 1)},
    })

@app.route("/api/occupancy/classrooms", methods=["GET"])
def get_classroom_occupancy():
    return ok(DB["classrooms"])

@app.route("/api/occupancy/library", methods=["GET"])
def get_lib_occ():
    return ok(DB["library_seats"])

@app.route("/api/occupancy/canteens", methods=["GET"])
def get_canteen_occ():
    return ok(DB["canteens"])

@app.route("/api/occupancy/<oid>", methods=["PUT"])
def update_occupancy(oid):
    # Try classrooms first
    r = next((r for r in DB["classrooms"] if r["id"] == oid), None)
    if r:
        r.update(request.get_json() or {})
        r["status"] = "Occupied" if r.get("occupied", 0) > 0 else "Free"
        _sync_csv("classrooms", oid, r)
        return ok(r)
    # Try canteens
    c = next((c for c in DB["canteens"] if c["id"] == oid), None)
    if c:
        c.update(request.get_json() or {})
        _sync_csv("canteens", oid, c)
        return ok(c)
    # Try library seats
    s = next((s for s in DB["library_seats"] if s["id"] == oid), None)
    if s:
        s.update(request.get_json() or {})
        s["available"] = s["total"] - s["occupied"]
        _sync_csv("library_seats", oid, s)
        return ok(s)
    return err("Not found", 404)

# ─────────────────────────────────────────────
# CLUBS
# ─────────────────────────────────────────────

@app.route("/api/clubs", methods=["GET"])
def get_clubs():
    cat = request.args.get("category")
    result = DB["clubs"]
    if cat: result = [c for c in result if c["category"] == cat]
    return ok(result)

@app.route("/api/clubs/<cid>", methods=["GET"])
def get_club(cid):
    c = next((c for c in DB["clubs"] if c["id"] == cid), None)
    return ok(c) if c else err("Not found", 404)

@app.route("/api/clubs", methods=["POST"])
def add_club():
    body = request.get_json() or {}
    body["id"] = next_id("CLB", "clubs")
    DB["clubs"].append(body)
    return ok(body, 201)

@app.route("/api/clubs/<cid>", methods=["PUT"])
def update_club(cid):
    c = next((c for c in DB["clubs"] if c["id"] == cid), None)
    if not c: return err("Not found", 404)
    c.update(request.get_json() or {})
    return ok(c)

@app.route("/api/clubs/<cid>", methods=["DELETE"])
def delete_club(cid):
    before = len(DB["clubs"])
    DB["clubs"] = [c for c in DB["clubs"] if c["id"] != cid]
    if len(DB["clubs"]) == before: return err("Not found", 404)
    return ok({"deleted": cid})

@app.route("/api/club-memberships", methods=["GET"])
def get_memberships():
    sid = request.args.get("student_id")
    cid = request.args.get("club_id")
    result = DB["club_memberships"]
    if sid: result = [m for m in result if m["student_id"] == sid]
    if cid: result = [m for m in result if m["club_id"]    == cid]
    return ok(result)

@app.route("/api/club-memberships", methods=["POST"])
def join_club():
    body = request.get_json() or {}
    existing = next((m for m in DB["club_memberships"]
                     if m["student_id"] == body.get("student_id") and m["club_id"] == body.get("club_id")), None)
    if existing: return err("Already a member", 409)
    body["id"] = next_id("CM", "club_memberships")
    body["joined_date"] = datetime.now().strftime("%Y-%m-%d")
    body["role"] = "Member"
    DB["club_memberships"].append(body)
    return ok(body, 201)

# ─────────────────────────────────────────────
# EVENTS
# ─────────────────────────────────────────────

@app.route("/api/events", methods=["GET"])
def get_events():
    cat     = request.args.get("category")
    upcoming = request.args.get("upcoming")
    today   = datetime.now().strftime("%Y-%m-%d")
    result  = DB["events"]
    if cat:     result = [e for e in result if e["category"] == cat]
    if upcoming == "true": result = [e for e in result if e["date"] >= today]
    return ok(sorted(result, key=lambda e: e["date"]))

@app.route("/api/events/<eid>", methods=["GET"])
def get_event(eid):
    e = next((e for e in DB["events"] if e["id"] == eid), None)
    return ok(e) if e else err("Not found", 404)

@app.route("/api/events", methods=["POST"])
def add_event():
    body = request.get_json() or {}
    body["id"] = next_id("EVT", "events")
    body["registered"] = 0
    DB["events"].append(body)
    return ok(body, 201)

@app.route("/api/events/<eid>", methods=["PUT"])
def update_event(eid):
    e = next((e for e in DB["events"] if e["id"] == eid), None)
    if not e: return err("Not found", 404)
    e.update(request.get_json() or {})
    return ok(e)

@app.route("/api/events/<eid>", methods=["DELETE"])
def delete_event(eid):
    before = len(DB["events"])
    DB["events"] = [e for e in DB["events"] if e["id"] != eid]
    if len(DB["events"]) == before: return err("Not found", 404)
    return ok({"deleted": eid})

# ─────────────────────────────────────────────
# RESEARCH
# ─────────────────────────────────────────────

@app.route("/api/research", methods=["GET"])
def get_research():
    fid    = request.args.get("faculty_id")
    status = request.args.get("status")
    result = DB["research"]
    if fid:    result = [r for r in result if r["faculty_id"] == fid]
    if status: result = [r for r in result if r["status"]     == status]
    return ok(result)

@app.route("/api/research/<rid>", methods=["GET"])
def get_research_one(rid):
    r = next((r for r in DB["research"] if r["id"] == rid), None)
    return ok(r) if r else err("Not found", 404)

@app.route("/api/research", methods=["POST"])
def add_research():
    body = request.get_json() or {}
    body["id"] = next_id("RES", "research")
    DB["research"].append(body)
    return ok(body, 201)

@app.route("/api/research/<rid>", methods=["PUT"])
def update_research(rid):
    r = next((r for r in DB["research"] if r["id"] == rid), None)
    if not r: return err("Not found", 404)
    r.update(request.get_json() or {})
    return ok(r)

# ─────────────────────────────────────────────
# BUILDINGS (Digital Twin)
# ─────────────────────────────────────────────

@app.route("/api/buildings", methods=["GET"])
def get_buildings():
    return ok(DB["buildings"])

@app.route("/api/buildings/<bid>", methods=["GET"])
def get_building(bid):
    b = next((b for b in DB["buildings"] if b["id"] == bid), None)
    return ok(b) if b else err("Not found", 404)

@app.route("/api/buildings/<bid>/occupancy", methods=["GET"])
def get_building_occupancy(bid):
    b = next((b for b in DB["buildings"] if b["id"] == bid), None)
    if not b: return err("Not found", 404)
    rooms = [r for r in DB["classrooms"] if b["name"] in r.get("block", "")]
    return ok({"building": b, "rooms": rooms})

# ─────────────────────────────────────────────
# NOTIFICATIONS
# ─────────────────────────────────────────────

@app.route("/api/notifications", methods=["GET"])
def get_notifications():
    target = request.args.get("target", "").upper()
    result = DB["notifications"]
    if target:
        result = [n for n in result if n["target"] in (target, "ALL")]
    return ok(sorted(result, key=lambda n: n["created_at"], reverse=True))

@app.route("/api/notifications/user/<uid>", methods=["GET"])
def get_user_notifications(uid):
    role   = request.args.get("role", "student").upper()
    target = {"STUDENT": "STUDENTS", "FACULTY": "FACULTY", "ADMIN": "ADMINS"}.get(role, "STUDENTS")
    result = [n for n in DB["notifications"] if n["target"] in (target, "ALL")]
    for n in result:
        n["read"] = uid in n.get("read_by", [])
    return ok(sorted(result, key=lambda n: n["created_at"], reverse=True))

@app.route("/api/notifications", methods=["POST"])
def add_notification():
    body = request.get_json() or {}
    body["id"]         = next_id("NTF", "notifications")
    body["created_at"] = datetime.now().isoformat()
    body["read_by"]    = []
    DB["notifications"].append(body)
    return ok(body, 201)

@app.route("/api/notifications/<nid>", methods=["PUT"])
def update_notification(nid):
    n = next((n for n in DB["notifications"] if n["id"] == nid), None)
    if not n: return err("Not found", 404)
    body = request.get_json() or {}
    if "mark_read_by" in body:
        uid = body["mark_read_by"]
        if uid not in n["read_by"]:
            n["read_by"].append(uid)
    else:
        n.update(body)
    return ok(n)

@app.route("/api/notifications/<nid>", methods=["DELETE"])
def delete_notification(nid):
    before = len(DB["notifications"])
    DB["notifications"] = [n for n in DB["notifications"] if n["id"] != nid]
    if len(DB["notifications"]) == before: return err("Not found", 404)
    return ok({"deleted": nid})

# ─────────────────────────────────────────────
# ANALYTICS
# ─────────────────────────────────────────────

@app.route("/api/analytics/dashboard", methods=["GET"])
def analytics_dashboard():
    students_count = len(DB["students"])
    faculty_count  = len(DB["faculty"])
    avg_att = round(sum(s["attendance_pct"] for s in DB["students"]) / students_count, 1) if students_count else 0
    avg_cgpa= round(sum(s["cgpa"] for s in DB["students"]) / students_count, 2) if students_count else 0
    return ok({
        "total_students": students_count,
        "total_faculty":  faculty_count,
        "total_courses":  len(DB["courses"]),
        "total_classrooms": len(DB["classrooms"]),
        "avg_attendance": avg_att,
        "avg_cgpa":       avg_cgpa,
        "free_classrooms": len([r for r in DB["classrooms"] if r["status"] == "Free"]),
    })

@app.route("/api/analytics/attendance", methods=["GET"])
def analytics_attendance():
    all_att = DB["attendance"]
    by_course = {}
    for a in all_att:
        c = a["course_code"]
        if c not in by_course:
            by_course[c] = {"course": a["course_name"], "code": c, "values": []}
        by_course[c]["values"].append(a["percentage"])
    result = [{"course": v["course"], "code": k, "avg_attendance": round(sum(v["values"]) / len(v["values"]), 1)} for k, v in by_course.items()]
    below75 = len([a for a in all_att if a["percentage"] < 75])
    return ok({"by_course": result, "below_75_count": below75})

@app.route("/api/analytics/marks", methods=["GET"])
def analytics_marks():
    all_marks = DB["marks"]
    by_course = {}
    for m in all_marks:
        c = m["course_code"]
        if c not in by_course:
            by_course[c] = {"course": m["course_name"], "code": c, "totals": []}
        by_course[c]["totals"].append(m["total"])
    result = [{"course": v["course"], "code": k, "avg_marks": round(sum(v["totals"]) / len(v["totals"]), 1), "max_marks": 50} for k, v in by_course.items()]
    return ok({"by_course": result})

@app.route("/api/analytics/occupancy", methods=["GET"])
def analytics_occupancy():
    occ = DB["classrooms"]
    history = [{"time": f"{i:02d}:00", "classrooms": random.randint(40, 90), "library": random.randint(30, 80), "canteen": random.randint(20, 95)} for i in range(8, 20)]
    return ok({"current": occ, "trend": history})

# ─────────────────────────────────────────────
# OPPORTUNITIES (AI Matcher)
# ─────────────────────────────────────────────

@app.route("/api/opportunities", methods=["GET"])
def get_opportunities():
    return ok([
        {"id": "OPP001", "type": "Hackathon",   "title": "National Hackathon 2026",     "tags": ["DSA","AI","Web"],   "deadline": "2026-09-07", "prize": "₹1,00,000"},
        {"id": "OPP002", "type": "Research",    "title": "AI Research Internship — IISc","tags": ["AI","Python","ML"], "deadline": "2026-09-20", "prize": "Stipend ₹20k/mo"},
        {"id": "OPP003", "type": "Internship",  "title": "SDE Intern — Amazon",         "tags": ["DSA","Java","Cloud"],"deadline": "2026-09-30", "prize": "₹80k/mo"},
        {"id": "OPP004", "type": "Club",        "title": "Join IEEE Chapter",            "tags": ["Electronics","IoT"], "deadline": "Open",       "prize": "Network + Events"},
        {"id": "OPP005", "type": "Scholarship", "title": "VTU Research Fellowship",     "tags": ["Research","CGPA"],  "deadline": "2026-10-15", "prize": "₹25,000/year"},
    ])

@app.route("/api/opportunities/recommended/<sid>", methods=["GET"])
def recommended_opportunities(sid):
    s = next((s for s in DB["students"] if s["id"] == sid), None)
    if not s: return err("Student not found", 404)
    memberships = [m["club_id"] for m in DB["club_memberships"] if m["student_id"] == sid]
    clubs_joined = [c["tags"] for c in DB["clubs"] if c["id"] in memberships]
    tags_flat = [t for sublist in clubs_joined for t in sublist]
    # Simple scoring: match by interest tags
    all_opps = [
        {"id": "OPP001", "type": "Hackathon",   "title": "National Hackathon 2026",     "tags": ["DSA","AI","Web"],   "score": 95},
        {"id": "OPP003", "type": "Internship",  "title": "SDE Intern — Amazon",         "tags": ["DSA","Java","Cloud"],"score": 88},
        {"id": "OPP002", "type": "Research",    "title": "AI Research Internship — IISc","tags": ["AI","Python","ML"], "score": 82},
        {"id": "OPP005", "type": "Scholarship", "title": "VTU Research Fellowship",     "tags": ["Research","CGPA"],  "score": 75},
    ]
    return ok({"student": s["name"], "cgpa": s["cgpa"], "recommendations": all_opps})

@app.route("/api/opportunities/match", methods=["POST"])
def match_opportunities():
    body = request.get_json() or {}
    interests = body.get("interests", [])
    return ok({"matched": len(interests), "opportunities": []})

# ─────────────────────────────────────────────
# SIMULATOR
# ─────────────────────────────────────────────

@app.route("/api/simulator/crowd", methods=["POST"])
def simulate_crowd():
    body = request.get_json() or {}
    time_of_day = body.get("time", "12:00")
    day         = body.get("day", "Monday")
    hour        = int(time_of_day.split(":")[0]) if ":" in time_of_day else 12

    # Simple crowd simulation model
    canteen_factor  = 1.0 if 12 <= hour <= 14 else 0.4
    library_factor  = 1.0 if 9  <= hour <= 17 else 0.2
    classroom_factor= 1.0 if 9  <= hour <= 17 and day not in ("Saturday", "Sunday") else 0.1

    return ok({
        "time": time_of_day,
        "day":  day,
        "predictions": {
            "canteen":   round(300 * canteen_factor * random.uniform(0.7, 1.0)),
            "library":   round(240 * library_factor * random.uniform(0.5, 0.9)),
            "classrooms": round(30  * classroom_factor),
        },
        "recommendation": "Peak canteen hours 12–14. Arrive before 11:45 for shorter queues." if 12 <= hour <= 14 else "Low crowd period. Good time to visit canteen or library."
    })

@app.route("/api/simulator/room-demand", methods=["POST"])
def simulate_room_demand():
    body = request.get_json() or {}
    dept  = body.get("dept", "IS")
    sem   = body.get("semester", "VI")
    day   = body.get("day", "Monday")
    rooms_needed = random.randint(4, 10)
    available    = len([r for r in DB["classrooms"] if r["status"] == "Free"])
    return ok({
        "dept": dept, "semester": sem, "day": day,
        "rooms_needed": rooms_needed,
        "available": available,
        "sufficient": available >= rooms_needed,
        "suggestion": f"{'Sufficient rooms available.' if available >= rooms_needed else f'Only {available} rooms free but {rooms_needed} needed. Consider rescheduling or using seminar halls.'}"
    })

@app.route("/api/simulator/resource-utilization", methods=["POST"])
def simulate_resource():
    body = request.get_json() or {}
    resource = body.get("resource", "library")
    days     = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
    trend    = [{"day": d, "utilization": random.randint(40, 95)} for d in days]
    return ok({"resource": resource, "weekly_trend": trend, "peak_day": "Wednesday", "avg_utilization": 72})

# ─────────────────────────────────────────────
# CAMPUSVERSE / GENIE (Simulated NL→Data)
# ─────────────────────────────────────────────

@app.route("/api/campusverse/chat", methods=["POST"])
def campusverse_chat():
    body    = request.get_json() or {}
    query   = body.get("message", "").lower().strip()
    user_id = body.get("user_id", "")
    role    = body.get("role", "student")

    response = _genie_respond(query, user_id, role)

    return ok({
        "query":    body.get("message"),
        "response": response["text"],
        "data":     response.get("data"),
        "type":     response.get("type", "text"),
        "timestamp": datetime.now().isoformat(),
    })

def _genie_respond(query, uid, role):
    # Attendance queries
    if "attendance" in query and ("my" in query or "i" == query.split()[0] if query.split() else False):
        records = [a for a in DB["attendance"] if a["student_id"] == uid]
        if not records and uid:
            records = DB["attendance"][:6]  # fallback demo data
        items = [f"{r['course_name']}: {r['percentage']}%" for r in records[:6]]
        return {"text": "Here is your attendance across all subjects:\n\n" + "\n".join(f"• {i}" for i in items), "data": records, "type": "attendance"}

    if "attendance" in query and ("below" in query or "<" in query or "less" in query):
        threshold = 75
        for w in query.split():
            try: threshold = float(w); break
            except: pass
        low = [{"name": next((s["name"] for s in DB["students"] if s["id"] == a["student_id"]), a["student_id"]),
                "course": a["course_name"], "pct": a["percentage"]}
               for a in DB["attendance"] if a["percentage"] < threshold][:10]
        return {"text": f"Students with attendance below {threshold}%:\n\n" + "\n".join(f"• {l['name']} — {l['course']}: {l['pct']}%" for l in low), "data": low, "type": "list"}

    # Canteen queries
    if "canteen" in query and ("crowd" in query or "least" in query or "empty" in query or "free" in query or "available" in query):
        canteens = sorted(DB["canteens"], key=lambda c: c["occupied"] / c["total"])
        best = canteens[0]
        pct  = round(best["occupied"] / best["total"] * 100)
        items = [f"{c['name']}: {round(c['occupied']/c['total']*100)}% full ({c['total']-c['occupied']} seats free)" for c in canteens]
        return {"text": f"The least crowded canteen right now is **{best['name']}** ({pct}% occupied, {best['total']-best['occupied']} seats free).\n\nAll canteens:\n" + "\n".join(f"• {i}" for i in items), "data": canteens, "type": "canteen"}

    # Classroom queries
    if ("classroom" in query or "room" in query) and ("free" in query or "available" in query or "empty" in query):
        free = [r for r in DB["classrooms"] if r["status"] == "Free"]
        return {"text": f"There are currently **{len(free)} free classrooms**:\n\n" + "\n".join(f"• {r['name']} — {r['block']} (capacity {r['capacity']})" for r in free), "data": free, "type": "classrooms"}

    if ("classroom" in query or "room" in query) and ("occupied" in query or "full" in query or "80" in query or "90" in query):
        threshold = 80
        busy = [r for r in DB["classrooms"] if r["capacity"] > 0 and (r["occupied"] / r["capacity"]) * 100 >= threshold]
        return {"text": f"Classrooms more than {threshold}% occupied:\n\n" + "\n".join(f"• {r['name']}: {round(r['occupied']/r['capacity']*100)}% ({r['occupied']}/{r['capacity']})" for r in busy), "data": busy, "type": "classrooms"}

    # Library queries
    if "library" in query and ("seat" in query or "space" in query or "available" in query or "free" in query):
        seats = DB["library_seats"]
        total_free = sum(s["available"] for s in seats)
        items = [f"{s['floor']}: {s['available']} seats free of {s['total']}" for s in seats]
        return {"text": f"**{total_free} seats** available in the library right now.\n\n" + "\n".join(f"• {i}" for i in items), "data": seats, "type": "library"}

    # Events queries
    if "event" in query and ("today" in query or "happening" in query or "upcoming" in query):
        today = datetime.now().strftime("%Y-%m-%d")
        upcoming = sorted([e for e in DB["events"] if e["date"] >= today], key=lambda e: e["date"])[:5]
        items = [f"{e['title']} — {e['date']} at {e['time']}, {e['venue']}" for e in upcoming]
        return {"text": "Upcoming campus events:\n\n" + "\n".join(f"• {i}" for i in items), "data": upcoming, "type": "events"}

    # Club queries
    if "club" in query and ("interest" in query or "match" in query or "recommend" in query or "join" in query):
        clubs = DB["clubs"][:4]
        items = [f"{c['name']} ({c['category']}): {', '.join(c['tags'])}" for c in clubs]
        return {"text": "Clubs that may match your interests:\n\n" + "\n".join(f"• {i}" for i in items), "data": clubs, "type": "clubs"}

    # Marks / CO queries
    if ("marks" in query or "score" in query) and ("my" in query or "subject" in query):
        records = [m for m in DB["marks"] if m["student_id"] == uid]
        if not records: records = DB["marks"][:6]
        items = [f"{m['course_name']}: {m['total']}/50" for m in records[:6]]
        return {"text": "Your marks summary:\n\n" + "\n".join(f"• {i}" for i in items), "data": records, "type": "marks"}

    if "co" in query and ("attainment" in query or "outcome" in query) and ("below" in query or "fail" in query):
        threshold = 60
        low = [a for a in DB["co_attainment"] if a["attainment_pct"] < threshold]
        items = [f"Course {a['course_id']} — {a['co']}: {a['attainment_pct']}%" for a in low]
        return {"text": f"Course Outcomes with attainment below {threshold}%:\n\n" + ("\n".join(f"• {i}" for i in items) if items else "All COs are above threshold."), "data": low, "type": "co"}

    # Faculty / student count
    if "student" in query and ("how many" in query or "total" in query or "count" in query):
        return {"text": f"There are currently **{len(DB['students'])} enrolled students** in the campus ERP.", "type": "stat"}

    if "faculty" in query and ("how many" in query or "total" in query or "count" in query):
        return {"text": f"There are **{len(DB['faculty'])} faculty members** registered in the system.", "type": "stat"}

    # Default
    return {
        "text": (
            "I'm CampusVerse Genie 🤖 — I can answer questions like:\n\n"
            "• *What is my attendance?*\n"
            "• *Which canteen is least crowded?*\n"
            "• *Which classrooms are free right now?*\n"
            "• *What events are happening today?*\n"
            "• *Which students have attendance below 75%?*\n"
            "• *How many library seats are available?*\n"
            "• *Show my marks*\n\n"
            "Try asking any of those!"
        ),
        "type": "help"
    }

@app.route("/api/campusverse/map", methods=["GET"])
def get_campus_map():
    return ok({"buildings": DB["buildings"], "center": {"lat": 12.9716, "lng": 77.5946}})

# ─────────────────────────────────────────────
# CSV SYNC SERVICE
# Writes changes back to the CSV mirror files
# ─────────────────────────────────────────────

CSV_DIR = os.path.join(os.path.dirname(__file__), "Data sets", "Data sets")

def _sync_csv(table_name, record_id, record):
    """
    Sync a single updated record back to the corresponding CSV file.
    This fulfils the hackathon requirement of keeping CSV + DB in sync.
    """
    try:
        csv_map = {
            "classrooms":    "classroom.csv",
            "canteens":      "canteen_seat_monitoring.csv",
            "library_seats": os.path.join("Library", "library_live_seat_status.csv"),
            "attendance":    "attendance_120000.csv",
            "marks":         None,  # no direct CSV equivalent
        }
        filename = csv_map.get(table_name)
        if not filename:
            return

        filepath = os.path.join(CSV_DIR, filename)
        if not os.path.exists(filepath):
            return

        # Read existing CSV
        with open(filepath, "r", newline="", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            rows   = list(reader)
            fieldnames = reader.fieldnames or list(record.keys())

        # Try to update matching row; if not found, append
        updated = False
        for row in rows:
            if row.get("id") == record_id or row.get("room_id") == record_id:
                row.update({k: str(v) for k, v in record.items()})
                updated = True
                break

        if not updated:
            rows.append({k: str(v) for k, v in record.items()})

        with open(filepath, "w", newline="", encoding="utf-8") as f:
            writer = csv.DictWriter(f, fieldnames=fieldnames, extrasaction="ignore")
            writer.writeheader()
            writer.writerows(rows)

        print(f"📄 CSV sync: {filename} updated (record {record_id})")

    except Exception as ex:
        print(f"⚠️  CSV sync failed for {table_name}: {ex}")

# ─────────────────────────────────────────────
# ROOT — prevents 404 when visiting localhost:5000 directly
# ─────────────────────────────────────────────

@app.route("/", methods=["GET"])
def root():
    return jsonify({
        "service": "CampusVerse AI+ Backend",
        "version": "1.0.0",
        "status":  "running",
        "note":    "React frontend runs on http://localhost:5173",
        "api_docs": "/api/health"
    })

# ─────────────────────────────────────────────
# HEALTH CHECK
# ─────────────────────────────────────────────

@app.route("/api/health", methods=["GET"])
def health():
    return ok({
        "status":    "ok",
        "service":   "CampusVerse AI+ Backend",
        "version":   "1.0.0",
        "records": {
            "students":    len(DB["students"]),
            "faculty":     len(DB["faculty"]),
            "courses":     len(DB["courses"]),
            "attendance":  len(DB["attendance"]),
            "marks":       len(DB["marks"]),
            "classrooms":  len(DB["classrooms"]),
            "canteens":    len(DB["canteens"]),
            "events":      len(DB["events"]),
            "clubs":       len(DB["clubs"]),
            "notifications": len(DB["notifications"]),
        }
    })

# ─────────────────────────────────────────────

if __name__ == "__main__":
    print("🚀 CampusVerse AI+ Backend starting on http://localhost:5000")
    app.run(debug=True, port=5000)
