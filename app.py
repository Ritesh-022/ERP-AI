"""
CampusVerse AI+ — Flask Backend
Real data loaded from CSV files in Data sets/
Persistent writes go to SQLAlchemy (SQLite campusverse.db)
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
import csv, os, json, random, io, traceback, http.client, urllib.parse

app = Flask(__name__)
CORS(app, origins=["http://localhost:5173", "http://localhost:3000"])

# ─────────────────────────────────────────────────────────────
# SQLALCHEMY  (SQLite — campusverse.db next to app.py)
# ─────────────────────────────────────────────────────────────
BASE_DIR_EARLY = os.path.dirname(os.path.abspath(__file__))
app.config["SQLALCHEMY_DATABASE_URI"] = os.environ.get(
    "DATABASE_URL",
    f"sqlite:///{os.path.join(BASE_DIR_EARLY, 'campusverse.db')}"
)
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
db = SQLAlchemy(app)

# ── Models ────────────────────────────────────────────────────
class Mark(db.Model):
    __tablename__ = "marks"
    mark_id         = db.Column(db.String(64),  primary_key=True)
    student_id      = db.Column(db.String(32),  nullable=False, index=True)
    course_code     = db.Column(db.String(32),  nullable=False, index=True)
    course_name     = db.Column(db.String(128))
    faculty_id      = db.Column(db.String(32))
    department_code = db.Column(db.String(16))
    semester        = db.Column(db.String(4))
    section         = db.Column(db.String(4))
    ia1             = db.Column(db.Integer, default=0)
    ia2             = db.Column(db.Integer, default=0)
    assignment      = db.Column(db.Integer, default=0)
    total           = db.Column(db.Integer, default=0)
    max_marks       = db.Column(db.Integer, default=50)

    def to_dict(self):
        return {c.name: getattr(self, c.name) for c in self.__table__.columns}


class Event(db.Model):
    __tablename__ = "events"
    event_id    = db.Column(db.String(16),  primary_key=True)
    title       = db.Column(db.String(128), nullable=False)
    date        = db.Column(db.String(16))
    time        = db.Column(db.String(8))
    venue       = db.Column(db.String(128))
    organizer   = db.Column(db.String(64))
    category    = db.Column(db.String(32))
    description = db.Column(db.Text)
    registered  = db.Column(db.Integer, default=0)
    capacity    = db.Column(db.Integer, default=0)

    def to_dict(self):
        return {c.name: getattr(self, c.name) for c in self.__table__.columns}


class Notification(db.Model):
    __tablename__ = "notifications"
    notif_id   = db.Column(db.String(16),  primary_key=True)
    title      = db.Column(db.String(128), nullable=False)
    message    = db.Column(db.Text)
    from_name  = db.Column(db.String(64))
    target     = db.Column(db.String(16))   # STUDENTS / FACULTY / ALL
    priority   = db.Column(db.String(8))
    created_at = db.Column(db.String(32))
    read_by    = db.Column(db.Text, default="[]")  # JSON list

    def to_dict(self):
        d = {c.name: getattr(self, c.name) for c in self.__table__.columns}
        try:
            d["read_by"] = json.loads(d["read_by"] or "[]")
        except Exception:
            d["read_by"] = []
        return d


class CourseOutcome(db.Model):
    __tablename__ = "course_outcomes"
    co_id           = db.Column(db.String(16),  primary_key=True)
    course_code     = db.Column(db.String(32),  nullable=False, index=True)
    co_number       = db.Column(db.String(8))
    description     = db.Column(db.Text)
    bloom_level     = db.Column(db.String(32))
    faculty_id      = db.Column(db.String(32))
    department_code = db.Column(db.String(16))

    def to_dict(self):
        return {c.name: getattr(self, c.name) for c in self.__table__.columns}


class ClubMembership(db.Model):
    __tablename__ = "club_memberships"
    membership_id = db.Column(db.String(16), primary_key=True)
    student_id    = db.Column(db.String(32), nullable=False, index=True)
    club_id       = db.Column(db.String(16), nullable=False, index=True)
    role          = db.Column(db.String(32), default="Member")
    join_date     = db.Column(db.String(16))

    def to_dict(self):
        return {c.name: getattr(self, c.name) for c in self.__table__.columns}


class AttendanceRecord(db.Model):
    __tablename__ = "attendance"
    attendance_id   = db.Column(db.String(32),  primary_key=True)
    student_id      = db.Column(db.String(32),  nullable=False, index=True)
    course_code     = db.Column(db.String(32),  index=True)
    course_name     = db.Column(db.String(128))
    faculty_id      = db.Column(db.String(32))
    department_code = db.Column(db.String(16))
    semester        = db.Column(db.String(4))
    section         = db.Column(db.String(4))
    date            = db.Column(db.String(16))
    status          = db.Column(db.String(8))   # present / absent

    def to_dict(self):
        return {c.name: getattr(self, c.name) for c in self.__table__.columns}

# ─────────────────────────────────────────────────────────────
# PATHS
# ─────────────────────────────────────────────────────────────
BASE_DIR  = os.path.dirname(os.path.abspath(__file__))
DATA_DIR  = os.path.join(BASE_DIR, "Data sets", "Data sets")
LIB_DIR   = os.path.join(DATA_DIR, "Library")

def csv_path(filename):
    return os.path.join(DATA_DIR, filename)

def lib_path(filename):
    return os.path.join(LIB_DIR, filename)

# ─────────────────────────────────────────────────────────────
# CSV LOADER
# ─────────────────────────────────────────────────────────────
def load_csv(filepath, limit=None):
    rows = []
    try:
        with open(filepath, encoding="utf-8-sig") as f:
            reader = csv.DictReader(f)
            for i, row in enumerate(reader):
                if limit and i >= limit:
                    break
                rows.append({k.strip(): v.strip() for k, v in row.items()})
    except Exception as e:
        print(f"[WARN] load_csv({filepath}): {e}")
    return rows

def write_csv(filepath, rows, fieldnames=None):
    if not rows:
        return
    if not fieldnames:
        fieldnames = list(rows[0].keys())
    try:
        with open(filepath, "w", newline="", encoding="utf-8") as f:
            writer = csv.DictWriter(f, fieldnames=fieldnames, extrasaction="ignore")
            writer.writeheader()
            writer.writerows(rows)
    except Exception as e:
        print(f"[WARN] write_csv({filepath}): {e}")

# ─────────────────────────────────────────────────────────────
# IN-MEMORY STORE  (loaded once at startup from CSVs)
# ─────────────────────────────────────────────────────────────
print("[*] Loading CSV data...")

DB = {
    "students":       load_csv(csv_path("student_row.csv")),
    "faculty":        load_csv(csv_path("faculty_updated_with_research.csv")),
    "departments":    load_csv(csv_path("departments.csv")),
    "classrooms":     load_csv(csv_path("classroom.csv")),
    "clubs":          load_csv(csv_path("clubs.csv")),
    "club_memberships": load_csv(csv_path("club_memberships.csv")),
    "research":       load_csv(csv_path("research_assistance_mapping.csv")),
    "buildings":      load_csv(csv_path("CampusVerse_Building_Directory.csv")),
    "canteen_tables": load_csv(csv_path("canteen_seat_monitoring.csv")),
    "timetable":      load_csv(csv_path("VTU_2022_96_Timetables_Dataset_CORRECTED.csv")),
    "attendance":     load_csv(csv_path("attendance_120000.csv")),
    # library
    "lib_books":        load_csv(lib_path("library_books.csv")),
    "lib_seats":        load_csv(lib_path("library_live_seat_status.csv")),
    "lib_summary":      load_csv(lib_path("library_live_summary.csv")),
    "lib_transactions": load_csv(lib_path("library_transactions.csv"), limit=5000),
    "lib_borrowers":    load_csv(lib_path("library_borrower_summary.csv")),
    "lib_occ_history":  load_csv(lib_path("library_occupancy_history.csv")),
    # persistent tables (CSV-backed)
    "marks":          [],
    "notifications":  [],
    "events":         [],
    "course_outcomes": [],
    "co_attainment":   [],
}

# ─────────────────────────────────────────────────────────────
# PERSISTENCE HELPERS  (SQLAlchemy-backed)
# ─────────────────────────────────────────────────────────────
# CSV_PATHS kept only for read-heavy tables that never mutate via API
CSV_PATHS = {
    "students":       csv_path("student_row.csv"),
    "faculty":        csv_path("faculty_updated_with_research.csv"),
    "classrooms":     csv_path("classroom.csv"),
    "canteen_tables": csv_path("canteen_seat_monitoring.csv"),
}

def sync_csv(dataset_name, rows):
    """Write back to CSV for tables that are still CSV-only (classrooms, canteen)."""
    filepath = CSV_PATHS.get(dataset_name)
    if not filepath:
        return False
    write_csv(filepath, rows)
    return True

# ── DB helpers that now talk to SQLAlchemy ────────────────────────────────
def _db_marks():
    """Return all marks as list-of-dicts (mirrors old DB['marks'])."""
    return [m.to_dict() for m in Mark.query.all()]

def _db_events():
    return [e.to_dict() for e in Event.query.order_by(Event.date).all()]

def _db_notifications():
    return [n.to_dict() for n in Notification.query.order_by(Notification.created_at.desc()).all()]

def _db_course_outcomes():
    return [c.to_dict() for c in CourseOutcome.query.all()]

def _db_memberships():
    return [m.to_dict() for m in ClubMembership.query.all()]

def _db_attendance():
    """Return attendance from SQLAlchemy (used after writes; reads use DB cache)."""
    return [a.to_dict() for a in AttendanceRecord.query.all()]

# ── SQLAlchemy DB init + seeding (runs inside app context) ──
def _seed_marks_db():
    """Generate plausible marks for each (student, course) pair found in attendance."""
    seen = set()
    batch = []
    for row in DB["attendance"]:
        key = (row.get("student_id", ""), row.get("course_code", ""))
        if key in seen or not key[0] or not key[1]:
            continue
        seen.add(key)
        ia1  = random.randint(10, 20)
        ia2  = random.randint(10, 20)
        asgn = random.randint(5, 10)
        batch.append(Mark(
            mark_id=f"MRK-{key[0]}-{key[1]}",
            student_id=key[0], course_code=key[1],
            course_name=row.get("course_name", ""),
            faculty_id=row.get("faculty_id", ""),
            department_code=row.get("department_code", ""),
            semester=row.get("semester", ""),
            section=row.get("section", ""),
            ia1=ia1, ia2=ia2, assignment=asgn,
            total=ia1 + ia2 + asgn, max_marks=50,
        ))
    db.session.bulk_save_objects(batch)
    db.session.commit()

with app.app_context():
    db.create_all()

    # ── Marks: seed if table empty ───────────────────────────
    if Mark.query.count() == 0:
        _seed_marks_db()
    DB["marks"] = _db_marks()

    # ── Club memberships: import CSV into DB if table empty ──
    if ClubMembership.query.count() == 0:
        csv_members = load_csv(csv_path("club_memberships.csv"))
        db.session.bulk_save_objects([
            ClubMembership(
                membership_id=r.get("membership_id", f"CM{i:04d}"),
                student_id=r.get("student_id", ""),
                club_id=r.get("club_id", ""),
                role=r.get("role", "Member"),
                join_date=r.get("join_date", ""),
            ) for i, r in enumerate(csv_members)
        ])
        db.session.commit()
    DB["club_memberships"] = _db_memberships()

    # ── Events: seed if table empty ──────────────────────────
    if Event.query.count() == 0:
        db.session.bulk_save_objects([
            Event(event_id="EVT001", title="National Hackathon 2026",      date="2026-09-10", time="09:00", venue="Seminar Hall A",   organizer="Coding Club",    category="Technical", description="24-hour national hackathon",    registered=45,  capacity=100),
            Event(event_id="EVT002", title="AI Workshop — LLMs & Agents",  date="2026-09-05", time="10:30", venue="Auditorium",       organizer="AI/ML Club",     category="Workshop",  description="Hands-on LLM workshop",         registered=80,  capacity=120),
            Event(event_id="EVT003", title="Cultural Night 2026",          date="2026-09-20", time="17:00", venue="Open Air Theatre", organizer="Cultural Comm",  category="Cultural",  description="Annual cultural extravaganza",  registered=200, capacity=500),
            Event(event_id="EVT004", title="IEEE Tech Fest",               date="2026-09-15", time="09:00", venue="Block B Hall",     organizer="IEEE Chapter",   category="Technical", description="Annual IEEE festival",          registered=60,  capacity=150),
            Event(event_id="EVT005", title="Industry Connect — TCS Visit", date="2026-09-12", time="11:00", venue="Conference Room",  organizer="Placement Cell", category="Placement", description="TCS campus session",            registered=120, capacity=150),
            Event(event_id="EVT006", title="Blood Donation Camp",          date="2026-09-08", time="08:00", venue="Main Lawn",        organizer="NSS",            category="Social",    description="NSS blood donation drive",      registered=35,  capacity=200),
        ])
        db.session.commit()
    DB["events"] = _db_events()

    # ── Notifications: seed if table empty ───────────────────
    if Notification.query.count() == 0:
        db.session.bulk_save_objects([
            Notification(notif_id="NTF001", title="IA-2 Schedule",      message="IA-2 exams begin September 15.",                        from_name="Administration", target="STUDENTS", priority="HIGH",   created_at="2026-09-02T10:00:00", read_by="[]"),
            Notification(notif_id="NTF002", title="Faculty Meeting",    message="Mandatory meeting Sep 6, 10 AM, Conference Hall.",       from_name="Dean Academics", target="FACULTY",  priority="HIGH",   created_at="2026-09-01T09:00:00", read_by="[]"),
            Notification(notif_id="NTF003", title="Library Due Books",  message="Several overdue books. Return immediately.",             from_name="Library",        target="STUDENTS", priority="MEDIUM", created_at="2026-08-31T08:00:00", read_by="[]"),
            Notification(notif_id="NTF004", title="Hackathon Open",     message="National Hackathon 2026 open. Deadline Sep 7.",          from_name="Coding Club",    target="STUDENTS", priority="LOW",    created_at="2026-08-30T12:00:00", read_by="[]"),
            Notification(notif_id="NTF005", title="Block B Maintenance",message="Block B unavailable Sep 8 for maintenance.",             from_name="Administration", target="ALL",      priority="MEDIUM", created_at="2026-08-28T09:00:00", read_by="[]"),
        ])
        db.session.commit()
    DB["notifications"] = _db_notifications()

    # ── Course outcomes: load from DB ────────────────────────
    DB["course_outcomes"] = _db_course_outcomes()

print(f"[OK] Loaded: {len(DB['students'])} students | {len(DB['faculty'])} faculty | "
      f"{len(DB['attendance'])} attendance | {len(DB['marks'])} marks | "
      f"{len(DB['lib_books'])} books | {len(DB['lib_transactions'])} transactions")

# ─────────────────────────────────────────────────────────────
# AUTH
# ─────────────────────────────────────────────────────────────
ADMINS = [
    {
        "id":       os.environ.get("ADMIN_ID",       "ADM001"),
        "name":     os.environ.get("ADMIN_NAME",     "Admin User"),
        "email":    os.environ.get("ADMIN_EMAIL",    "admin@campusverse.edu"),
        "password": os.environ.get("ADMIN_PASSWORD", "admin123"),
        "role":     "admin",
    },
]

def _norm_dob(raw):
    """Normalise DOB to YYYY-MM-DD regardless of input format."""
    if not raw:
        return ""
    raw = raw.strip()
    # already YYYY-MM-DD
    if len(raw) == 10 and raw[4] == "-":
        return raw
    # DD-MM-YYYY  (faculty format)
    if len(raw) == 10 and raw[2] == "-":
        d, m, y = raw.split("-")
        return f"{y}-{m}-{d}"
    return raw

def _dob_matches(stored_dob, entered_dob):
    """Accept DD-MM-YYYY, YYYY-MM-DD, or DDMMYYYY from the user."""
    if not entered_dob:
        return False
    entered_dob = entered_dob.strip().replace("/", "-")
    # normalise both sides
    stored = _norm_dob(stored_dob)
    # try to normalise entered value
    if len(entered_dob) == 8 and entered_dob.isdigit():
        # DDMMYYYY
        entered_dob = f"{entered_dob[:2]}-{entered_dob[2:4]}-{entered_dob[4:]}"
    entered = _norm_dob(entered_dob)
    return stored == entered

# ─────────────────────────────────────────────────────────────
# HELPERS
# ─────────────────────────────────────────────────────────────
def ok(data, status=200):
    return jsonify({"success": True, "data": data}), status

def err(msg, status=400):
    return jsonify({"success": False, "error": msg}), status

def get_role():
    """Read role from X-User-Role header (set by frontend after login)."""
    return request.headers.get("X-User-Role", "student").lower()

def require_role(*allowed):
    """Return an error response if caller's role is not in allowed, else None."""
    if get_role() not in allowed:
        return err("Forbidden: insufficient role", 403)
    return None

def paginate(lst, page=1, per_page=50):
    page, per_page = max(1, int(page)), min(200, max(1, int(per_page)))
    total = len(lst)
    start = (page - 1) * per_page
    return {
        "items": lst[start:start + per_page],
        "total": total,
        "page": page,
        "per_page": per_page,
        "pages": (total + per_page - 1) // per_page,
    }

# ─────────────────────────────────────────────────────────────
# ROOT
# ─────────────────────────────────────────────────────────────
@app.route("/", methods=["GET"])
def root():
    return ok({"service":"CampusVerse AI+ Backend","status":"running",
               "frontend":"http://localhost:5173","docs":"/api/health"})

# ─────────────────────────────────────────────────────────────
# AUTH
# ─────────────────────────────────────────────────────────────
@app.route("/api/auth/login", methods=["POST"])
def login():
    """
    Accepts any combination of identifying fields:
      Student : usn (student_id), department_code, date_of_birth
      Faculty : faculty_id,       department_code, date_of_birth
      Admin   : email + password

    Auth rules
    ----------
    Student  — must supply USN + DOB  (dept optional, used as extra check if supplied)
    Faculty  — must supply faculty_id + DOB  (dept optional)
    Admin    — email + password
    """
    body   = request.get_json() or {}
    role   = body.get("role", "").strip().lower()

    # ── Admin (email + password) ──────────────────────────────
    email    = body.get("email","").strip().lower()
    password = body.get("password","").strip()
    if role == "admin" or (not role and email):
        for a in ADMINS:
            if a["email"].lower() == email and a["password"] == password:
                return ok({"role":"admin","id":a["id"],"name":a["name"],"email":a["email"]})
        if role == "admin":
            return err("Invalid admin credentials", 401)

    # ── Student (USN + DOB) ───────────────────────────────────
    usn   = body.get("usn","").strip().upper()        # student_id e.g. 1DS22IS001
    dept  = body.get("department_code","").strip().upper()
    dob   = body.get("date_of_birth","").strip()      # DD-MM-YYYY or YYYY-MM-DD

    if role in ("student","") and usn:
        s = next((s for s in DB["students"]
                  if s.get("student_id","").upper() == usn), None)
        if not s:
            return err("USN not found", 401)
        # DOB is required
        if dob and not _dob_matches(s.get("date_of_birth",""), dob):
            return err("Date of birth does not match", 401)
        if not dob:
            return err("Date of birth is required", 401)
        # optional dept cross-check
        if dept and s.get("department_code","").upper() != dept:
            return err("Department does not match", 401)
        return ok({
            "role":     "student",
            "id":       s["student_id"],
            "name":     s["full_name"],
            "email":    s.get("email",""),
            "dept":     s.get("department_code",""),
            "semester": s.get("semester",""),
            "section":  s.get("section",""),
            "usn":      s["student_id"],
        })

    # ── Faculty (faculty_id + DOB) ────────────────────────────
    fac_id = body.get("faculty_id","").strip()        # e.g. 19IS32
    if not fac_id:
        fac_id = usn  # allow reuse of the same field

    if role in ("faculty","") and fac_id:
        f = next((f for f in DB["faculty"]
                  if f.get("faculty_id","").upper() == fac_id.upper()), None)
        if not f:
            return err("Faculty ID not found", 401)
        if dob and not _dob_matches(f.get("date_of_birth",""), dob):
            return err("Date of birth does not match", 401)
        if not dob:
            return err("Date of birth is required", 401)
        if dept and f.get("department_code","").upper() != dept:
            return err("Department does not match", 401)
        return ok({
            "role":        "faculty",
            "id":          f["faculty_id"],
            "name":        f["full_name"],
            "email":       f.get("email",""),
            "dept":        f.get("department_code",""),
            "designation": f.get("designation",""),
            "faculty_id":  f["faculty_id"],
        })

    # ── Fallback: try email match for faculty ─────────────────
    if email:
        for f in DB["faculty"]:
            if f.get("email","").lower() == email:
                if dob and not _dob_matches(f.get("date_of_birth",""), dob):
                    return err("Date of birth does not match", 401)
                if not dob:
                    return err("Date of birth is required", 401)
                return ok({"role":"faculty","id":f["faculty_id"],"name":f["full_name"],
                           "email":f["email"],"dept":f.get("department_code",""),
                           "faculty_id":f["faculty_id"]})
        for s in DB["students"]:
            if s.get("email","").lower() == email:
                if dob and not _dob_matches(s.get("date_of_birth",""), dob):
                    return err("Date of birth does not match", 401)
                if not dob:
                    return err("Date of birth is required", 401)
                return ok({"role":"student","id":s["student_id"],"name":s["full_name"],
                           "email":s["email"],"dept":s.get("department_code",""),
                           "usn":s["student_id"]})

    return err("Please provide USN/Faculty ID and date of birth", 400)

# ─────────────────────────────────────────────────────────────
# STUDENTS
# ─────────────────────────────────────────────────────────────
@app.route("/api/students", methods=["GET"])
def get_students():
    dept    = request.args.get("dept")
    sem     = request.args.get("semester")
    section = request.args.get("section")
    status  = request.args.get("status")
    q       = request.args.get("q","").lower()
    page    = request.args.get("page", 1)
    per     = request.args.get("per_page", 50)

    result = DB["students"]
    if dept:    result = [s for s in result if s.get("department_code") == dept]
    if sem:     result = [s for s in result if s.get("semester") == sem]
    if section: result = [s for s in result if s.get("section") == section]
    if status:  result = [s for s in result if s.get("academic_status","").lower() == status.lower()]
    if q:       result = [s for s in result if q in s.get("full_name","").lower()
                          or q in s.get("student_id","").lower()
                          or q in s.get("email","").lower()]

    return ok(paginate(result, page, per))

@app.route("/api/students/<sid>", methods=["GET"])
def get_student(sid):
    s = next((s for s in DB["students"] if s.get("student_id") == sid), None)
    if not s: return err("Student not found", 404)
    return ok(s)

@app.route("/api/students/<sid>/profile", methods=["GET"])
def get_student_profile(sid):
    """Full enriched profile: student + department details + attendance summary + club count."""
    s = next((s for s in DB["students"] if s.get("student_id") == sid), None)
    if not s: return err("Student not found", 404)

    # Enrich with department info
    dept = next((d for d in DB["departments"]
                 if d.get("department_code") == s.get("department_code")), {})

    # Attendance overall %
    att_rows = [a for a in DB["attendance"] if a.get("student_id") == sid]
    if att_rows:
        present = sum(1 for a in att_rows if a.get("status","").lower() == "present")
        att_pct = round(present / len(att_rows) * 100, 1)
    else:
        att_pct = None

    # Club memberships
    my_clubs = [m for m in DB["club_memberships"] if m.get("student_id") == sid]
    club_details = []
    for m in my_clubs:
        c = next((c for c in DB["clubs"] if c.get("club_id") == m.get("club_id")), {})
        if c:
            club_details.append({"club_id": c["club_id"], "club_name": c["club_name"],
                                  "role": m.get("role","Member"), "join_date": m.get("join_date","")})

    # Library transactions
    lib_txns = [t for t in DB["lib_transactions"] if t.get("student_id") == sid]
    active_books = [t for t in lib_txns if t.get("status","").lower() in ("borrowed","overdue")]

    profile = {**s,
        "department_name":  dept.get("department_name", s.get("department_code","")),
        "building_name":    dept.get("building_name",""),
        "hod_name":         dept.get("hod_name",""),
        "attendance_pct":   att_pct,
        "clubs":            club_details,
        "books_borrowed":   len(active_books),
    }
    return ok(profile)

@app.route("/api/students", methods=["POST"])
def add_student():
    body = request.get_json() or {}
    DB["students"].append(body)
    write_csv(csv_path("student_row.csv"), DB["students"])
    return ok(body, 201)

@app.route("/api/students/<sid>", methods=["PUT"])
def update_student(sid):
    s = next((s for s in DB["students"] if s.get("student_id") == sid), None)
    if not s: return err("Not found", 404)
    s.update(request.get_json() or {})
    write_csv(csv_path("student_row.csv"), DB["students"])
    return ok(s)

@app.route("/api/students/<sid>", methods=["DELETE"])
def delete_student(sid):
    before = len(DB["students"])
    DB["students"] = [s for s in DB["students"] if s.get("student_id") != sid]
    if len(DB["students"]) == before: return err("Not found", 404)
    write_csv(csv_path("student_row.csv"), DB["students"])
    return ok({"deleted": sid})

# ─────────────────────────────────────────────────────────────
# FACULTY
# ─────────────────────────────────────────────────────────────
@app.route("/api/faculty", methods=["GET"])
def get_faculty():
    dept = request.args.get("dept")
    q    = request.args.get("q","").lower()
    page = request.args.get("page", 1)
    per  = request.args.get("per_page", 50)
    result = DB["faculty"]
    if dept: result = [f for f in result if f.get("department_code") == dept]
    if q:    result = [f for f in result if q in f.get("full_name","").lower()
                       or q in f.get("faculty_id","").lower()]
    return ok(paginate(result, page, per))

@app.route("/api/faculty/<fid>", methods=["GET"])
def get_faculty_one(fid):
    f = next((f for f in DB["faculty"] if f.get("faculty_id") == fid), None)
    if not f: return err("Not found", 404)
    return ok(f)

@app.route("/api/faculty/<fid>", methods=["PUT"])
def update_faculty(fid):
    f = next((f for f in DB["faculty"] if f.get("faculty_id") == fid), None)
    if not f: return err("Not found", 404)
    f.update(request.get_json() or {})
    write_csv(csv_path("faculty_updated_with_research.csv"), DB["faculty"])
    return ok(f)

# ─────────────────────────────────────────────────────────────
# DEPARTMENTS
# ─────────────────────────────────────────────────────────────
@app.route("/api/departments", methods=["GET"])
def get_departments():
    return ok(DB["departments"])

@app.route("/api/departments/<did>", methods=["GET"])
def get_dept(did):
    d = next((d for d in DB["departments"]
              if d.get("department_id") == did or d.get("department_code") == did), None)
    return ok(d) if d else err("Not found", 404)

# ─────────────────────────────────────────────────────────────
# CLASSROOMS
# ─────────────────────────────────────────────────────────────
@app.route("/api/classrooms", methods=["GET"])
def get_classrooms():
    status = request.args.get("status")
    dept   = request.args.get("dept")
    result = DB["classrooms"]
    if status: result = [r for r in result if r.get("status","").lower() == status.lower()]
    if dept:   result = [r for r in result if r.get("department_id") == dept]
    return ok(result)

@app.route("/api/classrooms/available", methods=["GET"])
def available_classrooms():
    return ok([r for r in DB["classrooms"] if r.get("status","").lower() == "available"])

@app.route("/api/classrooms/<rid>", methods=["GET"])
def get_classroom(rid):
    r = next((r for r in DB["classrooms"] if r.get("classroom_id") == rid), None)
    return ok(r) if r else err("Not found", 404)

@app.route("/api/classrooms/<rid>", methods=["PUT"])
def update_classroom(rid):
    r = next((r for r in DB["classrooms"] if r.get("classroom_id") == rid), None)
    if not r: return err("Not found", 404)
    r.update(request.get_json() or {})
    write_csv(csv_path("classroom.csv"), DB["classrooms"])
    return ok(r)

# ─────────────────────────────────────────────────────────────
# TIMETABLE  (from VTU dataset)
# ─────────────────────────────────────────────────────────────
@app.route("/api/timetable", methods=["GET"])
def get_timetable():
    dept    = request.args.get("dept")
    sem     = request.args.get("semester")
    section = request.args.get("section")
    day     = request.args.get("day","").upper()
    page    = request.args.get("page", 1)
    per     = request.args.get("per_page", 100)

    result = DB["timetable"]
    if dept:    result = [t for t in result if t.get("branch","").upper() == dept.upper()]
    if sem:     result = [t for t in result if t.get("semester") == sem]
    if section: result = [t for t in result if t.get("section","").upper() == section.upper()]
    if day:     result = [t for t in result if t.get("day","").upper()[:3] == day[:3]]

    return ok(paginate(result, page, per))

# ─────────────────────────────────────────────────────────────
# ATTENDANCE  (real CSV data)
# ─────────────────────────────────────────────────────────────
@app.route("/api/attendance", methods=["GET"])
def get_attendance():
    sid     = request.args.get("student_id")
    course  = request.args.get("course_code")
    dept    = request.args.get("dept")
    sem     = request.args.get("semester")
    section = request.args.get("section")
    max_pct = request.args.get("max_pct")
    page    = request.args.get("page", 1)
    per     = request.args.get("per_page", 100)

    result = DB["attendance"]
    if sid:     result = [a for a in result if a.get("student_id") == sid]
    if course:  result = [a for a in result if a.get("course_code") == course]
    if dept:    result = [a for a in result if a.get("department_code") == dept]
    if sem:     result = [a for a in result if a.get("semester") == sem]
    if section: result = [a for a in result if a.get("section") == section]

    # compute per-student-course summary if filtering by student
    if sid and not course:
        return ok(_attendance_summary(sid))

    return ok(paginate(result, page, per))

def _attendance_summary(student_id):
    """Aggregate raw attendance rows into per-course summary."""
    rows = [a for a in DB["attendance"] if a.get("student_id") == student_id]
    courses = {}
    for row in rows:
        cc = row.get("course_code","")
        if cc not in courses:
            courses[cc] = {"course_code": cc,
                           "course_name": row.get("course_name",""),
                           "faculty_id": row.get("faculty_id",""),
                           "semester": row.get("semester",""),
                           "section": row.get("section",""),
                           "total": 0, "present": 0}
        courses[cc]["total"] += 1
        if row.get("status","").lower() == "present":
            courses[cc]["present"] += 1
    result = []
    for c in courses.values():
        c["percentage"] = round((c["present"] / c["total"]) * 100, 1) if c["total"] else 0
        result.append(c)
    return result

@app.route("/api/attendance/student/<sid>", methods=["GET"])
def get_attendance_student(sid):
    return ok(_attendance_summary(sid))

@app.route("/api/attendance/course/<course_code>", methods=["GET"])
def get_attendance_course(course_code):
    rows = [a for a in DB["attendance"] if a.get("course_code") == course_code]
    return ok(rows[:500])  # cap for safety

@app.route("/api/attendance/below75", methods=["GET"])
def attendance_below75():
    """Students with overall attendance < 75% across all courses."""
    dept    = request.args.get("dept")
    sem     = request.args.get("semester")
    section = request.args.get("section")
    try:
        threshold = float(request.args.get("threshold", 75))
        threshold = max(0.0, min(100.0, threshold))
    except (ValueError, TypeError):
        threshold = 75.0

    # Build per-student summary
    pool = DB["attendance"]
    if dept:    pool = [a for a in pool if a.get("department_code") == dept]
    if sem:     pool = [a for a in pool if a.get("semester") == sem]
    if section: pool = [a for a in pool if a.get("section") == section]

    students = {}
    for row in pool:
        sid = row.get("student_id","")
        if not sid: continue
        if sid not in students:
            students[sid] = {"student_id":sid,"total":0,"present":0,
                             "dept":row.get("department_code",""),
                             "semester":row.get("semester",""),
                             "section":row.get("section","")}
        students[sid]["total"] += 1
        if row.get("status","").lower() == "present":
            students[sid]["present"] += 1

    result = []
    for s in students.values():
        pct = round((s["present"]/s["total"])*100, 1) if s["total"] else 0
        if pct < threshold:
            # enrich with name
            info = next((x for x in DB["students"] if x.get("student_id") == s["student_id"]), {})
            s["name"] = info.get("full_name", s["student_id"])
            s["percentage"] = pct
            result.append(s)

    result.sort(key=lambda x: x["percentage"])
    return ok(result[:200])

@app.route("/api/attendance/<aid>", methods=["PUT"])
def update_attendance(aid):
    denied = require_role("faculty", "admin")
    if denied: return denied
    # check SQLAlchemy first, then fall back to in-memory CSV cache
    row = AttendanceRecord.query.get(aid)
    if row:
        for k, v in (request.get_json() or {}).items():
            if hasattr(row, k): setattr(row, k, v)
        db.session.commit()
        return ok(row.to_dict())
    # record is from CSV (not yet in DB) — update in-memory only
    mem = next((a for a in DB["attendance"] if a.get("attendance_id") == aid), None)
    if not mem: return err("Record not found", 404)
    mem.update(request.get_json() or {})
    return ok(mem)

@app.route("/api/attendance", methods=["POST"])
def add_attendance():
    denied = require_role("faculty", "admin")
    if denied: return denied
    body = request.get_json() or {}
    aid = f"ATT{AttendanceRecord.query.count() + len(DB['attendance']) + 1:07d}"
    row = AttendanceRecord(
        attendance_id=aid,
        student_id=body.get("student_id",""),
        course_code=body.get("course_code",""),
        course_name=body.get("course_name",""),
        faculty_id=body.get("faculty_id",""),
        department_code=body.get("department_code",""),
        semester=body.get("semester",""),
        section=body.get("section",""),
        date=body.get("date",""),
        status=body.get("status","present"),
    )
    db.session.add(row)
    db.session.commit()
    d = row.to_dict()
    DB["attendance"].append(d)
    return ok(d, 201)

# ─────────────────────────────────────────────────────────────
# MARKS
# ─────────────────────────────────────────────────────────────
@app.route("/api/marks", methods=["GET"])
def get_marks():
    sid    = request.args.get("student_id")
    course = request.args.get("course_code")
    dept   = request.args.get("dept")
    page   = request.args.get("page", 1)
    per    = request.args.get("per_page", 100)
    result = DB["marks"]
    if sid:    result = [m for m in result if m.get("student_id") == sid]
    if course: result = [m for m in result if m.get("course_code") == course]
    if dept:   result = [m for m in result if m.get("department_code") == dept]
    return ok(paginate(result, page, per))

@app.route("/api/marks/student/<sid>", methods=["GET"])
def get_marks_student(sid):
    return ok([m for m in DB["marks"] if m.get("student_id") == sid])

@app.route("/api/marks/<mid>", methods=["PUT"])
def update_marks(mid):
    denied = require_role("faculty", "admin")
    if denied: return denied
    row = Mark.query.get(mid)
    if not row: return err("Not found", 404)
    body = request.get_json() or {}
    for k, v in body.items():
        if hasattr(row, k): setattr(row, k, v)
    row.total = (row.ia1 or 0) + (row.ia2 or 0) + (row.assignment or 0)
    db.session.commit()
    DB["marks"] = _db_marks()
    return ok(row.to_dict())

# ─────────────────────────────────────────────────────────────
# CLUBS  (real CSV)
# ─────────────────────────────────────────────────────────────
@app.route("/api/clubs", methods=["GET"])
def get_clubs():
    cat = request.args.get("category")
    result = DB["clubs"]
    if cat: result = [c for c in result if c.get("club_category","").lower() == cat.lower()]
    return ok(result)

@app.route("/api/clubs/<cid>", methods=["GET"])
def get_club(cid):
    c = next((c for c in DB["clubs"] if c.get("club_id") == cid), None)
    return ok(c) if c else err("Not found", 404)

@app.route("/api/club-memberships", methods=["GET"])
def get_memberships():
    sid = request.args.get("student_id")
    cid = request.args.get("club_id")
    result = DB["club_memberships"]
    if sid: result = [m for m in result if m.get("student_id") == sid]
    if cid: result = [m for m in result if m.get("club_id") == cid]
    # enrich with club name
    club_map = {c["club_id"]: c["club_name"] for c in DB["clubs"]}
    for m in result:
        m["club_name"] = club_map.get(m.get("club_id",""), "")
    return ok(result)

@app.route("/api/club-memberships", methods=["POST"])
def join_club():
    body = request.get_json() or {}
    sid  = body.get("student_id","")
    cid  = body.get("club_id","")
    if ClubMembership.query.filter_by(student_id=sid, club_id=cid).first():
        return err("Already a member", 409)
    row = ClubMembership(
        membership_id=f"CM{ClubMembership.query.count()+1:04d}",
        student_id=sid, club_id=cid,
        role="Member",
        join_date=datetime.now().strftime("%d-%m-%Y"),
    )
    db.session.add(row)
    db.session.commit()
    DB["club_memberships"] = _db_memberships()
    return ok(row.to_dict(), 201)

# ─────────────────────────────────────────────────────────────
# EVENTS
# ─────────────────────────────────────────────────────────────
@app.route("/api/events", methods=["GET"])
def get_events():
    today    = datetime.now().strftime("%Y-%m-%d")
    upcoming = request.args.get("upcoming")
    result   = DB["events"]
    if upcoming == "true":
        result = [e for e in result if e.get("date","") >= today]
    return ok(sorted(result, key=lambda e: e.get("date","")))

@app.route("/api/events", methods=["POST"])
def add_event():
    denied = require_role("admin", "faculty")
    if denied: return denied
    body = request.get_json() or {}
    row = Event(
        event_id=f"EVT{Event.query.count()+1:03d}",
        title=body.get("title",""), date=body.get("date",""),
        time=body.get("time",""), venue=body.get("venue",""),
        organizer=body.get("organizer",""), category=body.get("category",""),
        description=body.get("description",""),
        registered=int(body.get("registered",0)), capacity=int(body.get("capacity",0)),
    )
    db.session.add(row)
    db.session.commit()
    DB["events"] = _db_events()
    return ok(row.to_dict(), 201)

@app.route("/api/events/<eid>", methods=["PUT"])
def update_event(eid):
    denied = require_role("admin", "faculty")
    if denied: return denied
    row = Event.query.get(eid)
    if not row: return err("Not found", 404)
    for k, v in (request.get_json() or {}).items():
        if hasattr(row, k): setattr(row, k, v)
    db.session.commit()
    DB["events"] = _db_events()
    return ok(row.to_dict())

@app.route("/api/events/<eid>", methods=["DELETE"])
def delete_event(eid):
    denied = require_role("admin")
    if denied: return denied
    row = Event.query.get(eid)
    if not row: return err("Not found", 404)
    db.session.delete(row)
    db.session.commit()
    DB["events"] = _db_events()
    return ok({"deleted": eid})

# ─────────────────────────────────────────────────────────────
# RESEARCH
# ─────────────────────────────────────────────────────────────
@app.route("/api/research", methods=["GET"])
def get_research():
    fid    = request.args.get("faculty_id")
    dept   = request.args.get("dept")
    page   = request.args.get("page", 1)
    per    = request.args.get("per_page", 50)
    result = DB["research"]
    if fid:  result = [r for r in result if r.get("lead_faculty_id") == fid
                       or fid in r.get("associate_faculty_ids","")]
    if dept: result = [r for r in result if r.get("department_code") == dept]
    return ok(paginate(result, page, per))

# ─────────────────────────────────────────────────────────────
# BUILDINGS  (real CSV)
# ─────────────────────────────────────────────────────────────
@app.route("/api/buildings", methods=["GET"])
def get_buildings():
    return ok(DB["buildings"])

@app.route("/api/buildings/<bid>", methods=["GET"])
def get_building(bid):
    b = next((b for b in DB["buildings"] if b.get("building_id") == bid), None)
    if not b: return err("Not found", 404)
    rooms = [r for r in DB["classrooms"] if r.get("building_id") == bid]
    return ok({"building": b, "rooms": rooms})

# ─────────────────────────────────────────────────────────────
# CANTEEN  (real CSV tables)
# ─────────────────────────────────────────────────────────────
@app.route("/api/canteens", methods=["GET"])
def get_canteens():
    tables = DB["canteen_tables"]
    total     = sum(int(t.get("total_seats",0))    for t in tables)
    occupied  = sum(int(t.get("occupied_seats",0)) for t in tables)
    return ok({
        "total_seats":    total,
        "occupied_seats": occupied,
        "available_seats": total - occupied,
        "occupancy_pct":  round(occupied/total*100, 1) if total else 0,
        "tables":         tables,
    })

@app.route("/api/canteens/tables", methods=["GET"])
def get_canteen_tables():
    return ok(DB["canteen_tables"])

@app.route("/api/canteens/tables/<tid>", methods=["PUT"])
def update_canteen_table(tid):
    t = next((t for t in DB["canteen_tables"] if t.get("table_id") == tid), None)
    if not t: return err("Not found", 404)
    t.update(request.get_json() or {})
    write_csv(csv_path("canteen_seat_monitoring.csv"), DB["canteen_tables"])
    return ok(t)

# ─────────────────────────────────────────────────────────────
# OCCUPANCY  (classrooms + canteen + library)
# ─────────────────────────────────────────────────────────────
@app.route("/api/occupancy", methods=["GET"])
def get_occupancy():
    # Classrooms
    rooms     = DB["classrooms"]
    total_cr  = sum(int(r.get("capacity",0)) for r in rooms)
    occ_cr    = sum(int(r.get("capacity",0)) for r in rooms if r.get("status","").lower() == "occupied")
    # Library
    lib_sum   = DB["lib_summary"]
    lib_row   = lib_sum[0] if lib_sum else {}
    total_lib = int(lib_row.get("total_seats",240))
    occ_lib   = int(lib_row.get("occupied_seats",145))
    # Canteen
    can_tables= DB["canteen_tables"]
    total_can = sum(int(t.get("total_seats",0))    for t in can_tables)
    occ_can   = sum(int(t.get("occupied_seats",0)) for t in can_tables)
    return ok({
        "classrooms": {"total":total_cr,  "occupied":occ_cr,  "free":total_cr-occ_cr,  "pct":round(occ_cr/total_cr*100,1)  if total_cr  else 0},
        "library":    {"total":total_lib, "occupied":occ_lib, "free":total_lib-occ_lib,"pct":round(occ_lib/total_lib*100,1) if total_lib else 0},
        "canteens":   {"total":total_can, "occupied":occ_can, "free":total_can-occ_can,"pct":round(occ_can/total_can*100,1) if total_can else 0},
    })

@app.route("/api/occupancy/<oid>", methods=["PUT"])
def update_occupancy(oid):
    denied = require_role("admin")
    if denied: return denied
    body = request.get_json() or {}
    r = next((r for r in DB["classrooms"] if r.get("classroom_id") == oid), None)
    if r:
        r.update(body)
        sync_csv("classrooms", DB["classrooms"])
        return ok(r)
    t = next((t for t in DB["canteen_tables"] if t.get("table_id") == oid), None)
    if t:
        t.update(body)
        sync_csv("canteen_tables", DB["canteen_tables"])
        return ok(t)
    return err("Not found", 404)

# ─────────────────────────────────────────────────────────────
# LIBRARY  (real CSV data)
# ─────────────────────────────────────────────────────────────
@app.route("/api/library/books", methods=["GET"])
def get_books():
    q      = request.args.get("q","").lower()
    domain = request.args.get("domain")
    avail  = request.args.get("available")
    page   = request.args.get("page", 1)
    per    = request.args.get("per_page", 50)
    result = DB["lib_books"]
    if q:      result = [b for b in result if q in b.get("title","").lower()
                         or q in b.get("author","").lower()]
    if domain: result = [b for b in result if b.get("domain","").lower() == domain.lower()]
    if avail == "true":
        result = [b for b in result if b.get("availability_status","").lower() == "available"]
    return ok(paginate(result, page, per))

@app.route("/api/library/seats", methods=["GET"])
def get_lib_seats():
    seats = DB["lib_seats"]
    # aggregate by floor
    floors = {}
    for s in seats:
        fl = s.get("floor","1")
        if fl not in floors:
            floors[fl] = {"floor": fl, "total":0, "occupied":0, "zones":{}}
        zone = s.get("study_zone","General")
        st   = s.get("status","").lower()
        floors[fl]["total"]    += 1
        if st == "occupied": floors[fl]["occupied"] += 1
        if zone not in floors[fl]["zones"]:
            floors[fl]["zones"][zone] = {"total":0,"occupied":0}
        floors[fl]["zones"][zone]["total"] += 1
        if st == "occupied": floors[fl]["zones"][zone]["occupied"] += 1
    result = []
    for fl, data in sorted(floors.items(), key=lambda x: x[0]):
        data["available"] = data["total"] - data["occupied"]
        data["pct"]       = round(data["occupied"]/data["total"]*100, 1) if data["total"] else 0
        result.append(data)
    return ok(result)

@app.route("/api/library/occupancy", methods=["GET"])
def get_lib_occupancy():
    summary = DB["lib_summary"]
    history = DB["lib_occ_history"][:48]  # last 48 snapshots
    return ok({"summary": summary[0] if summary else {}, "history": history})

@app.route("/api/library/transactions", methods=["GET"])
def get_lib_transactions():
    sid    = request.args.get("student_id")
    status = request.args.get("status")
    page   = request.args.get("page", 1)
    per    = request.args.get("per_page", 50)
    result = DB["lib_transactions"]
    if sid:    result = [t for t in result if t.get("student_id") == sid]
    if status: result = [t for t in result if t.get("status","").lower() == status.lower()]
    return ok(paginate(result, page, per))

@app.route("/api/library/borrowers", methods=["GET"])
def get_lib_borrowers():
    q    = request.args.get("q","").lower()
    dept = request.args.get("dept")
    page = request.args.get("page", 1)
    per  = request.args.get("per_page", 50)
    result = DB["lib_borrowers"]
    if q:    result = [b for b in result if q in b.get("borrower_name","").lower()
                       or q in b.get("student_id","").lower()]
    if dept: result = [b for b in result if b.get("department_code") == dept]
    return ok(paginate(result, page, per))

@app.route("/api/library/summary", methods=["PUT"])
def update_lib_summary():
    body = request.get_json() or {}
    if DB["lib_summary"]:
        DB["lib_summary"][0].update(body)
        write_csv(lib_path("library_live_summary.csv"), DB["lib_summary"])
        return ok(DB["lib_summary"][0])
    return err("No summary record", 404)

# ─────────────────────────────────────────────────────────────
# NOTIFICATIONS
# ─────────────────────────────────────────────────────────────
@app.route("/api/notifications", methods=["GET"])
def get_notifications():
    target = request.args.get("target","").upper()
    result = DB["notifications"]
    if target:
        result = [n for n in result if n.get("target") in (target, "ALL")]
    return ok(sorted(result, key=lambda n: n.get("created_at",""), reverse=True))

@app.route("/api/notifications/user/<uid>", methods=["GET"])
def get_user_notifications(uid):
    role   = request.args.get("role","student").upper()
    target = {"STUDENT":"STUDENTS","FACULTY":"FACULTY","ADMIN":"ADMINS"}.get(role,"STUDENTS")
    result = [n for n in DB["notifications"] if n.get("target") in (target, "ALL")]
    for n in result:
        n["read"] = uid in n.get("read_by",[])
    return ok(sorted(result, key=lambda n: n.get("created_at",""), reverse=True))

@app.route("/api/notifications", methods=["POST"])
def add_notification():
    denied = require_role("admin")
    if denied: return denied
    body = request.get_json() or {}
    row = Notification(
        notif_id=f"NTF{Notification.query.count()+1:03d}",
        title=body.get("title",""), message=body.get("message",""),
        from_name=body.get("from_name",""), target=body.get("target","ALL"),
        priority=body.get("priority","LOW"),
        created_at=datetime.now().isoformat(), read_by="[]",
    )
    db.session.add(row)
    db.session.commit()
    DB["notifications"] = _db_notifications()
    return ok(row.to_dict(), 201)

@app.route("/api/notifications/<nid>", methods=["PUT"])
def update_notification(nid):
    row = Notification.query.get(nid)
    if not row: return err("Not found", 404)
    body = request.get_json() or {}
    if "mark_read_by" in body:
        uid = body["mark_read_by"]
        readers = json.loads(row.read_by or "[]")
        if uid not in readers:
            readers.append(uid)
            row.read_by = json.dumps(readers)
    else:
        denied = require_role("admin")
        if denied: return denied
        for k, v in body.items():
            if hasattr(row, k) and k != "read_by": setattr(row, k, v)
    db.session.commit()
    DB["notifications"] = _db_notifications()
    return ok(row.to_dict())

@app.route("/api/notifications/<nid>", methods=["DELETE"])
def delete_notification(nid):
    denied = require_role("admin")
    if denied: return denied
    row = Notification.query.get(nid)
    if not row: return err("Not found", 404)
    db.session.delete(row)
    db.session.commit()
    DB["notifications"] = _db_notifications()
    return ok({"deleted": nid})

# ─────────────────────────────────────────────────────────────
# COURSE OUTCOMES
# ─────────────────────────────────────────────────────────────
@app.route("/api/course-outcomes", methods=["GET"])
def get_course_outcomes():
    course = request.args.get("course_code")
    result = DB["course_outcomes"]
    if course:
        result = [x for x in result if x.get("course_code") == course]
    return ok(result)

@app.route("/api/course-outcomes", methods=["POST"])
def add_course_outcome():
    denied = require_role("faculty", "admin")
    if denied: return denied
    body = request.get_json() or {}
    if not body.get("course_code"):
        return err("course_code is required")
    row = CourseOutcome(
        co_id=f"CO{CourseOutcome.query.count()+1:04d}",
        course_code=body.get("course_code",""),
        co_number=body.get("co_number",""),
        description=body.get("description",""),
        bloom_level=body.get("bloom_level",""),
        faculty_id=body.get("faculty_id",""),
        department_code=body.get("department_code",""),
    )
    db.session.add(row)
    db.session.commit()
    DB["course_outcomes"] = _db_course_outcomes()
    return ok(row.to_dict(), 201)

@app.route("/api/course-outcomes/<co_id>", methods=["PUT"])
def update_course_outcome(co_id):
    denied = require_role("faculty", "admin")
    if denied: return denied
    row = CourseOutcome.query.get(co_id)
    if not row: return err("Course outcome not found", 404)
    for k, v in (request.get_json() or {}).items():
        if hasattr(row, k): setattr(row, k, v)
    db.session.commit()
    DB["course_outcomes"] = _db_course_outcomes()
    return ok(row.to_dict())

# ─────────────────────────────────────────────────────────────
# ANALYTICS
# ─────────────────────────────────────────────────────────────
@app.route("/api/analytics/dashboard", methods=["GET"])
def analytics_dashboard():
    n  = len(DB["students"])
    avgcgpa = round(sum(float(s.get("cgpa",0) or 0) for s in DB["students"]) / n, 2) if n else 0
    # attendance from in-memory sample
    att_rows = DB["attendance"]
    present  = sum(1 for a in att_rows if a.get("status","").lower() == "present")
    att_pct  = round(present / len(att_rows) * 100, 1) if att_rows else 0
    return ok({
        "total_students":    n,
        "total_faculty":     len(DB["faculty"]),
        "total_departments": len(DB["departments"]),
        "total_classrooms":  len(DB["classrooms"]),
        "total_clubs":       len(DB["clubs"]),
        "avg_cgpa":          avgcgpa,
        "avg_attendance":    att_pct,
        "free_classrooms":   len([r for r in DB["classrooms"]
                                   if r.get("status","").lower() == "available"]),
        "lib_available_seats": int(DB["lib_summary"][0].get("available_seats",0)) if DB["lib_summary"] else 0,
    })

@app.route("/api/analytics/attendance", methods=["GET"])
def analytics_attendance():
    rows = DB["attendance"]
    by_course = {}
    for a in rows:
        cc = a.get("course_code","")
        if not cc: continue
        if cc not in by_course:
            by_course[cc] = {"code":cc,"name":a.get("course_name",""),"total":0,"present":0}
        by_course[cc]["total"]   += 1
        if a.get("status","").lower() == "present":
            by_course[cc]["present"] += 1
    result = []
    for v in by_course.values():
        v["avg_pct"] = round(v["present"]/v["total"]*100,1) if v["total"] else 0
        result.append(v)
    result.sort(key=lambda x: -x["avg_pct"])
    below75 = sum(1 for r in result if r["avg_pct"] < 75)
    return ok({"by_course": result, "below_75_count": below75})

@app.route("/api/analytics/occupancy", methods=["GET"])
def analytics_occ():
    history = DB["lib_occ_history"][:24]
    return ok({"library_history": history})

# ─────────────────────────────────────────────────────────────
# OPPORTUNITIES (AI Matcher)
# ─────────────────────────────────────────────────────────────
@app.route("/api/opportunities", methods=["GET"])
def get_opportunities():
    return ok([
        {"id":"OPP001","type":"Hackathon",   "title":"National Hackathon 2026",      "tags":["DSA","AI","Web"],    "deadline":"2026-09-07","prize":"₹1,00,000"},
        {"id":"OPP002","type":"Research",    "title":"AI Research Internship — IISc","tags":["AI","Python","ML"],  "deadline":"2026-09-20","prize":"₹20k/mo stipend"},
        {"id":"OPP003","type":"Internship",  "title":"SDE Intern — Amazon",          "tags":["DSA","Java","Cloud"],"deadline":"2026-09-30","prize":"₹80k/mo"},
        {"id":"OPP004","type":"Club",        "title":"Join IEEE Chapter",            "tags":["Electronics","IoT"], "deadline":"Open",      "prize":"Network + Events"},
        {"id":"OPP005","type":"Scholarship", "title":"VTU Research Fellowship",      "tags":["Research","CGPA"],   "deadline":"2026-10-15","prize":"₹25,000/year"},
    ])

@app.route("/api/opportunities/recommended/<sid>", methods=["GET"])
def recommended_opportunities(sid):
    s = next((s for s in DB["students"] if s.get("student_id") == sid), None)
    if not s: return err("Student not found", 404)

    cgpa = float(s.get("cgpa", 0) or 0)
    dept = s.get("department_code", "").upper()
    sem  = int(s.get("semester", 0) or 0)

    # Real club categories the student belongs to
    memberships  = [m for m in DB["club_memberships"] if m.get("student_id") == sid]
    joined_clubs = [c for c in DB["clubs"] if any(m.get("club_id") == c.get("club_id") for m in memberships)]
    student_cats = {c.get("club_category", "").lower() for c in joined_clubs}

    # Research papers/projects the student is linked to
    research_count = sum(
        1 for r in DB["research"]
        if sid in r.get("student_ids", "") or sid in r.get("associate_student_ids", "")
    )

    # Attendance overall %
    att_rows = [a for a in DB["attendance"] if a.get("student_id") == sid]
    att_pct  = round(sum(1 for a in att_rows if a.get("status","").lower()=="present") / len(att_rows) * 100, 1) if att_rows else 0

    def _score(base, bonuses):
        return min(100, round(base + sum(bonuses)))

    tech_dept = dept in ("CS", "IS", "EC", "EE", "ME", "CV", "AI", "DS")
    opps = [
        {
            "id": "OPP001", "type": "Hackathon", "title": "National Hackathon 2026",
            "tags": ["DSA", "AI", "Web"], "deadline": "2026-09-07", "prize": "₹1,00,000",
            "score": _score(60, [
                15 if tech_dept else 0,
                10 if any(c in student_cats for c in ("technical", "coding", "ai/ml")) else 0,
                10 if cgpa >= 8 else (5 if cgpa >= 7 else 0),
                5  if sem >= 4 else 0,
            ]),
        },
        {
            "id": "OPP002", "type": "Research", "title": "AI Research Internship — IISc",
            "tags": ["AI", "Python", "ML"], "deadline": "2026-09-20", "prize": "₹20k/mo stipend",
            "score": _score(40, [
                20 if cgpa >= 8.5 else (10 if cgpa >= 7.5 else 0),
                15 if research_count > 0 else 0,
                10 if any(c in student_cats for c in ("research", "ai/ml")) else 0,
                10 if tech_dept else 0,
            ]),
        },
        {
            "id": "OPP003", "type": "Internship", "title": "SDE Intern — Amazon",
            "tags": ["DSA", "Java", "Cloud"], "deadline": "2026-09-30", "prize": "₹80k/mo",
            "score": _score(50, [
                20 if tech_dept else 0,
                15 if cgpa >= 8 else (8 if cgpa >= 7 else 0),
                10 if any(c in student_cats for c in ("technical", "coding")) else 0,
                5  if sem >= 5 else 0,
            ]),
        },
        {
            "id": "OPP004", "type": "Club", "title": "Join IEEE Chapter",
            "tags": ["Electronics", "IoT"], "deadline": "Open", "prize": "Network + Events",
            "score": _score(50, [
                20 if dept in ("EC", "EE", "IS", "CS") else 0,
                15 if "ieee" not in student_cats else -30,  # penalise if already member
                10 if att_pct >= 75 else 0,
            ]),
        },
        {
            "id": "OPP005", "type": "Scholarship", "title": "VTU Research Fellowship",
            "tags": ["Research", "CGPA"], "deadline": "2026-10-15", "prize": "₹25,000/year",
            "score": _score(30, [
                30 if cgpa >= 9 else (20 if cgpa >= 8.5 else (10 if cgpa >= 8 else 0)),
                20 if research_count > 0 else 0,
                10 if att_pct >= 80 else 0,
            ]),
        },
    ]
    opps.sort(key=lambda x: -x["score"])
    return ok({
        "student":         s.get("full_name"),
        "cgpa":            cgpa,
        "dept":            dept,
        "attendance_pct":  att_pct,
        "clubs":           [c.get("club_name") for c in joined_clubs],
        "research_count":  research_count,
        "recommendations": opps,
    })

# ─────────────────────────────────────────────────────────────
# SIMULATOR
# ─────────────────────────────────────────────────────────────
@app.route("/api/simulator/crowd", methods=["POST"])
def simulate_crowd():
    body = request.get_json() or {}
    time_str = body.get("time","12:00")
    day      = body.get("day","Monday")
    try: hour = int(time_str.split(":")[0])
    except: hour = 12

    can_total = sum(int(t.get("total_seats",0))    for t in DB["canteen_tables"])
    can_occ   = sum(int(t.get("occupied_seats",0)) for t in DB["canteen_tables"])
    lib_row   = DB["lib_summary"][0] if DB["lib_summary"] else {}
    lib_total = int(lib_row.get("total_seats", 240))
    lib_occ   = int(lib_row.get("occupied_seats", 145))
    cr_free   = len([r for r in DB["classrooms"] if r.get("status","").lower() == "available"])

    factor_can  = 1.0 if 12 <= hour <= 14 else (0.6 if 10 <= hour <= 16 else 0.2)
    factor_lib  = 1.0 if  9 <= hour <= 17 else 0.15
    factor_cr   = 1.0 if  9 <= hour <= 17 and day not in ("Saturday","Sunday") else 0.05

    # Use real lib occupancy history to estimate variance instead of random
    hist = DB["lib_occ_history"]
    if hist:
        recent_pcts = [float(h.get("occupancy_percentage", 0)) for h in hist[-12:] if h.get("occupancy_percentage")]
        hist_factor = (sum(recent_pcts) / len(recent_pcts) / 100) if recent_pcts else 0.6
    else:
        hist_factor = 0.6
    pred_can = min(can_total, int(can_occ  * factor_can  * (0.9 + hist_factor * 0.2)))
    pred_lib = min(lib_total, int(lib_total * hist_factor * factor_lib))
    pred_cr  = max(0, int((len(DB["classrooms"]) - cr_free) * factor_cr))

    rec = ("🍴 Peak canteen time 12–14. Arrive before 11:45."
           if 12 <= hour <= 14 else
           "📚 Library busiest 14–17. Morning slots are quieter."
           if 14 <= hour <= 17 else
           "✅ Off-peak. All facilities have good availability.")

    return ok({"time":time_str,"day":day,
               "predictions":{"canteen":pred_can,"library":pred_lib,"classrooms_occupied":pred_cr},
               "recommendation":rec})

@app.route("/api/simulator/room-demand", methods=["POST"])
def simulate_room_demand():
    body = request.get_json() or {}
    dept  = body.get("dept","IS")
    sem   = body.get("semester","3")
    day   = body.get("day","Monday")
    tt    = [t for t in DB["timetable"]
             if t.get("branch","").upper() == dept.upper()
             and t.get("semester") == str(sem)
             and t.get("day","")[:3].upper() == day[:3].upper()]
    rooms_needed = len(set(t.get("room_id","") for t in tt if t.get("room_id")))
    available    = len([r for r in DB["classrooms"] if r.get("status","").lower() == "available"])
    return ok({"dept":dept,"semester":sem,"day":day,
               "rooms_needed":max(rooms_needed,1),"available":available,
               "sufficient":available >= rooms_needed,
               "suggestion":("Sufficient rooms available." if available >= rooms_needed
                              else f"Only {available} rooms free but {rooms_needed} needed.")})

@app.route("/api/simulator/resource-utilization", methods=["POST"])
def simulate_resource():
    body     = request.get_json() or {}
    resource = body.get("resource","library")
    days     = ["Mon","Tue","Wed","Thu","Fri","Sat"]
    # use real occupancy history if library, else derive from timetable/classrooms
    if resource == "library":
        hist = DB["lib_occ_history"]
        trend = []
        for i, d in enumerate(days):
            rows = [h for h in hist if i*4 <= hist.index(h) < (i+1)*4] if hist else []
            pct  = round(sum(float(r.get("occupancy_percentage",0)) for r in rows)/len(rows), 1) if rows else 0
            trend.append({"day":d,"utilization":pct})
    elif resource == "classrooms":
        total_cap = sum(int(r.get("capacity",0)) for r in DB["classrooms"]) or 1
        trend = []
        for d in days:
            occ_cap = sum(
                int(r.get("capacity",0)) for r in DB["classrooms"]
                if r.get("status","").lower() == "occupied"
            )
            # weight by day (weekends lower)
            day_factor = 0.2 if d == "Sat" else 1.0
            trend.append({"day":d,"utilization":round(occ_cap/total_cap*100*day_factor,1)})
    else:  # canteen
        can_total = sum(int(t.get("total_seats",0)) for t in DB["canteen_tables"]) or 1
        can_occ   = sum(int(t.get("occupied_seats",0)) for t in DB["canteen_tables"])
        base_pct  = round(can_occ/can_total*100, 1)
        # peak lunch hours → higher mid-week
        weights   = [0.8, 1.0, 1.0, 0.9, 0.85, 0.4]
        trend = [{"day":d,"utilization":round(base_pct*w,1)} for d,w in zip(days,weights)]
    avg = round(sum(t["utilization"] for t in trend)/len(trend), 1)
    peak = max(trend, key=lambda x: x["utilization"])["day"]
    return ok({"resource":resource,"weekly_trend":trend,"peak_day":peak,"avg_utilization":avg})

# ─────────────────────────────────────────────────────────────
# OLLAMA  (local LLM — default port 11434)
# ─────────────────────────────────────────────────────────────
OLLAMA_URL   = os.environ.get("OLLAMA_URL", "http://localhost:11434")
OLLAMA_MODEL = os.environ.get("OLLAMA_MODEL", "llama3")

def _build_context_snippet():
    """Tiny campus snapshot injected into every Ollama prompt."""
    lib  = DB["lib_summary"][0] if DB["lib_summary"] else {}
    can_total = sum(int(t.get("total_seats",0))    for t in DB["canteen_tables"])
    can_occ   = sum(int(t.get("occupied_seats",0)) for t in DB["canteen_tables"])
    cr_free   = len([r for r in DB["classrooms"] if r.get("status","").lower() == "available"])
    return (
        f"Campus live data — "
        f"Students: {len(DB['students'])}, Faculty: {len(DB['faculty'])}, "
        f"Free classrooms: {cr_free}, "
        f"Canteen seats available: {can_total - can_occ}/{can_total}, "
        f"Library seats available: {lib.get('available_seats','?')}/{lib.get('total_seats','?')}, "
        f"Upcoming events: {len(DB['events'])}."
    )

def _ollama(user_message, uid="", role="student"):
    """
    Send message to local Ollama instance via http.client.
    Returns response text string, or None if Ollama is unavailable.
    """
    system_prompt = (
        "You are CampusVerse AI, an intelligent assistant for a university ERP system. "
        "Answer questions about attendance, marks, classrooms, canteen, library, events, "
        "clubs, timetable, and faculty. Be concise and helpful. "
        f"Context: {_build_context_snippet()}"
    )
    payload = json.dumps({
        "model":  OLLAMA_MODEL,
        "prompt": f"{system_prompt}\n\nUser ({role}, id={uid}): {user_message}",
        "stream": False,
    }).encode()
    try:
        parsed   = urllib.parse.urlparse(OLLAMA_URL)
        host     = parsed.hostname or "localhost"
        port     = parsed.port or 11434
        use_ssl  = parsed.scheme == "https"
        ConnCls  = http.client.HTTPSConnection if use_ssl else http.client.HTTPConnection
        conn     = ConnCls(host, port, timeout=15)
        conn.request("POST", "/api/generate",
                     body=payload,
                     headers={"Content-Type": "application/json"})
        resp   = conn.getresponse()
        result = json.loads(resp.read().decode())
        conn.close()
        return result.get("response", "").strip() or None
    except Exception as e:
        print(f"[WARN] Ollama unavailable ({OLLAMA_URL}): {e}")
        return None

# ─────────────────────────────────────────────────────────────
# GENIE CHAT  (Ollama → keyword fallback)
# ─────────────────────────────────────────────────────────────
@app.route("/api/campusverse/chat", methods=["POST"])
def genie_chat():
    body    = request.get_json() or {}
    message = body.get("message", "")
    query   = message.lower().strip()
    user_id = body.get("user_id", "")
    role    = body.get("role", "student")

    # 1️⃣  Try Ollama first
    ollama_text = _ollama(message, user_id, role)
    if ollama_text:
        return ok({
            "query":     message,
            "response":  ollama_text,
            "data":      None,
            "type":      "text",
            "source":    "ollama",
            "timestamp": datetime.now().isoformat(),
        })

    # 2️⃣  Ollama down → keyword fallback
    resp = _genie(query, user_id, role)
    return ok({
        "query":     message,
        "response":  resp["text"],
        "data":      resp.get("data"),
        "type":      resp.get("type", "text"),
        "source":    "fallback",
        "timestamp": datetime.now().isoformat(),
    })

def _genie(query, uid, role):
    q = query

    # ── Attendance queries ──────────────────────────────────
    if "attendance" in q and ("my" in q or "what is" in q):
        summary = _attendance_summary(uid)
        if not summary:
            return {"text":"I couldn't find attendance records for your ID. Make sure you are logged in.","type":"info"}
        lines = [f"• **{s['course_name']} ({s['course_code']})**: {s['percentage']}% ({s['present']}/{s['total']} classes)  {'⚠️' if s['percentage']<75 else '✅'}" for s in summary]
        return {"text":"Here is your attendance summary:\n\n"+"\n".join(lines),"data":summary,"type":"attendance"}

    if "attendance" in q and ("below" in q or "less" in q or "<" in q or "short" in q or
                               any(w.rstrip("%").replace(".","",1).isdigit() and 0 < float(w.rstrip("%")) <= 100
                                   for w in q.split())):
        threshold = 75.0
        for w in q.split():
            cleaned = w.replace("%", "")
            try:
                val = float(cleaned)
                if 0 < val <= 100:
                    threshold = val
                    break
            except ValueError:
                pass
        low = []
        seen_students = {}
        for a in DB["attendance"]:
            sid = a.get("student_id","")
            if sid not in seen_students:
                seen_students[sid] = {"total":0,"present":0}
            seen_students[sid]["total"] += 1
            if a.get("status","").lower() == "present":
                seen_students[sid]["present"] += 1
        for sid, data in seen_students.items():
            pct = round(data["present"]/data["total"]*100,1) if data["total"] else 0
            if pct < threshold:
                info = next((s for s in DB["students"] if s.get("student_id")==sid),{})
                low.append({"student_id":sid,"name":info.get("full_name",sid),"percentage":pct,
                            "dept":info.get("department_code","")})
        low.sort(key=lambda x: x["percentage"])
        low = low[:15]
        lines = [f"• {l['name']} ({l['student_id']}) — {l['percentage']}%" for l in low]
        return {"text":f"Students with attendance below {threshold}%:\n\n"+"\n".join(lines)+f"\n\n*(showing top 15 of {len(low)})*","data":low,"type":"list"}

    # ── Canteen ─────────────────────────────────────────────
    if "canteen" in q and ("least" in q or "crowd" in q or "free" in q or "empty" in q or "available" in q):
        tables = DB["canteen_tables"]
        total  = sum(int(t.get("total_seats",0)) for t in tables)
        occ    = sum(int(t.get("occupied_seats",0)) for t in tables)
        avail  = total - occ
        pct    = round(occ/total*100,1) if total else 0
        return {"text":f"**Canteen Status**\n\n• Total seats: {total}\n• Occupied: {occ}\n• Available: {avail}\n• Occupancy: {pct}%\n\n{'🔴 Very crowded!' if pct>80 else '🟡 Moderately busy.' if pct>50 else '🟢 Plenty of seats available.'}",
                "data":{"total":total,"occupied":occ,"available":avail,"pct":pct},"type":"canteen"}

    # ── Classrooms ──────────────────────────────────────────
    if ("classroom" in q or "room" in q) and ("free" in q or "available" in q or "empty" in q):
        free = [r for r in DB["classrooms"] if r.get("status","").lower() == "available"]
        lines = [f"• **{r['classroom_id']}** — {r.get('room_type','')} | Capacity: {r.get('capacity','')} | Floor {r.get('floor','')}" for r in free[:15]]
        return {"text":f"There are **{len(free)} available classrooms** right now:\n\n"+"\n".join(lines),"data":free,"type":"classrooms"}

    if ("classroom" in q or "room" in q) and ("occupied" in q or "full" in q or "busy" in q):
        occ = [r for r in DB["classrooms"] if r.get("status","").lower() == "occupied"]
        lines = [f"• **{r['classroom_id']}** — Capacity {r.get('capacity','')}" for r in occ[:15]]
        return {"text":f"**{len(occ)} classrooms** are currently occupied:\n\n"+"\n".join(lines),"data":occ,"type":"classrooms"}

    # ── Library ─────────────────────────────────────────────
    if "library" in q and ("seat" in q or "space" in q or "available" in q or "free" in q):
        lib = DB["lib_summary"][0] if DB["lib_summary"] else {}
        total = int(lib.get("total_seats",240))
        occ   = int(lib.get("occupied_seats",145))
        avail = int(lib.get("available_seats", total-occ))
        silent= lib.get("silent_study_available","?")
        return {"text":f"**Library Seat Availability** (as of {lib.get('snapshot_time','now')})\n\n• Total: {total}\n• Occupied: {occ}\n• **Available: {avail}**\n• Silent Study: {silent} seats\n• Occupancy: {lib.get('occupancy_percentage','?')}%",
                "data":lib,"type":"library"}

    # ── Events ──────────────────────────────────────────────
    if "event" in q and ("today" in q or "upcoming" in q or "happening" in q):
        today   = datetime.now().strftime("%Y-%m-%d")
        upcoming = sorted([e for e in DB["events"] if e.get("date","") >= today], key=lambda e: e.get("date",""))[:5]
        lines = [f"• **{e['title']}** — {e['date']} at {e['time']}, {e['venue']} *(by {e['organizer']})*" for e in upcoming]
        return {"text":"Upcoming campus events:\n\n"+"\n".join(lines) if lines else "No upcoming events found.","data":upcoming,"type":"events"}

    # ── Clubs ───────────────────────────────────────────────
    if "club" in q and ("interest" in q or "match" in q or "join" in q or "recommend" in q):
        # get student's clubs first
        my_clubs = [m.get("club_id") for m in DB["club_memberships"] if m.get("student_id")==uid]
        other = [c for c in DB["clubs"] if c.get("club_id") not in my_clubs][:5]
        lines = [f"• **{c['club_name']}** ({c['club_category']}) — meets {c.get('meeting_day','')} {c.get('meeting_time','')}" for c in other]
        return {"text":"Clubs you might like:\n\n"+"\n".join(lines),"data":other,"type":"clubs"}

    # ── Marks ───────────────────────────────────────────────
    if ("marks" in q or "score" in q or "grade" in q) and ("my" in q or "what" in q):
        my_marks = [m for m in DB["marks"] if m.get("student_id")==uid]
        if not my_marks:
            return {"text":"No marks found for your account.","type":"info"}
        lines = [f"• **{m['course_name']} ({m['course_code']})**: IA1={m['ia1']} IA2={m['ia2']} Asgn={m['assignment']} → **{m['total']}/50**" for m in my_marks[:8]]
        return {"text":"Your Internal Assessment marks:\n\n"+"\n".join(lines),"data":my_marks,"type":"marks"}

    # ── Faculty / student counts ─────────────────────────────
    if "how many student" in q or ("total" in q and "student" in q):
        return {"text":f"There are **{len(DB['students'])} enrolled students** in the system.","type":"stat"}

    if "how many faculty" in q or ("total" in q and "faculty" in q):
        return {"text":f"There are **{len(DB['faculty'])} faculty members** registered.","type":"stat"}

    # ── Timetable ───────────────────────────────────────────
    if "timetable" in q or ("schedule" in q and "today" in q):
        day = datetime.now().strftime("%a").upper()
        rows = [t for t in DB["timetable"] if t.get("day","")[:3].upper() == day][:10]
        if not rows:
            return {"text":"No timetable entries found for today.","type":"info"}
        lines = [f"• {t.get('start','')}–{t.get('end','')} | **{t.get('subject','')}** | {t.get('room_id','')} | Sec {t.get('section','')}" for t in rows[:8]]
        return {"text":f"Today's ({day}) timetable sample:\n\n"+"\n".join(lines),"data":rows,"type":"timetable"}

    # ── Help / default ──────────────────────────────────────
    return {
        "text": (
            "Hi! I'm **CampusVerse Genie** 🤖 — ask me anything about campus data.\n\n"
            "Try:\n"
            "• *What is my attendance?*\n"
            "• *Which classrooms are free right now?*\n"
            "• *Which canteen is least crowded?*\n"
            "• *Show students with attendance below 75%*\n"
            "• *What events are happening today?*\n"
            "• *How many library seats are available?*\n"
            "• *Show my marks*\n"
            "• *How many students are enrolled?*"
        ),
        "type": "help"
    }

CAMPUS_LAT = float(os.environ.get("CAMPUS_LAT", "12.9078"))
CAMPUS_LNG = float(os.environ.get("CAMPUS_LNG", "77.4975"))

@app.route("/api/campusverse/map", methods=["GET"])
def campus_map():
    return ok({"buildings": DB["buildings"],
               "center":{"lat": CAMPUS_LAT, "lng": CAMPUS_LNG}})

# ─────────────────────────────────────────────────────────────
# HEALTH
# ─────────────────────────────────────────────────────────────
@app.route("/api/health", methods=["GET"])
def health():
    return ok({
        "status":"ok","service":"CampusVerse AI+ Backend","version":"2.0.0",
        "data_source":"CSV files (real data)",
        "records":{
            "students":     len(DB["students"]),
            "faculty":      len(DB["faculty"]),
            "departments":  len(DB["departments"]),
            "classrooms":   len(DB["classrooms"]),
            "attendance":   len(DB["attendance"]),
            "marks":        len(DB["marks"]),
            "clubs":        len(DB["clubs"]),
            "memberships":  len(DB["club_memberships"]),
            "lib_books":    len(DB["lib_books"]),
            "lib_seats":    len(DB["lib_seats"]),
            "lib_transactions": len(DB["lib_transactions"]),
            "events":       len(DB["events"]),
            "notifications":len(DB["notifications"]),
            "research":     len(DB["research"]),
            "buildings":    len(DB["buildings"]),
            "timetable":    len(DB["timetable"]),
        }
    })

# ─────────────────────────────────────────────────────────────
# ─────────────────────────────────────────────────────────────
# COURSES  (derived from timetable + attendance data)
# ─────────────────────────────────────────────────────────────
@app.route("/api/courses", methods=["GET"])
def get_courses():
    dept = request.args.get("dept")
    sem  = request.args.get("semester")
    # Build unique course list from attendance (richest source)
    seen = {}
    for row in DB["attendance"]:
        cc = row.get("course_code", "")
        if not cc or cc in seen:
            continue
        if dept and row.get("department_code", "") != dept:
            continue
        if sem and row.get("semester", "") != sem:
            continue
        seen[cc] = {
            "course_code":      cc,
            "course_name":      row.get("course_name", ""),
            "faculty_id":       row.get("faculty_id", ""),
            "department_code":  row.get("department_code", ""),
            "semester":         row.get("semester", ""),
            "section":          row.get("section", ""),
        }
    # Supplement with timetable for any codes not in attendance
    for row in DB["timetable"]:
        cc = row.get("course_code", "") or row.get("subject", "")
        if not cc or cc in seen:
            continue
        if dept and row.get("branch", "").upper() != dept.upper():
            continue
        if sem and row.get("semester", "") != sem:
            continue
        seen[cc] = {
            "course_code":     cc,
            "course_name":     row.get("subject", cc),
            "faculty_id":      row.get("faculty_id", ""),
            "department_code": row.get("branch", ""),
            "semester":        row.get("semester", ""),
            "section":         row.get("section", ""),
        }
    return ok(sorted(seen.values(), key=lambda x: (x["department_code"], x["semester"], x["course_code"])))


# ─────────────────────────────────────────────────────────────
# CO ATTAINMENT  (calculated from marks)
# ─────────────────────────────────────────────────────────────
@app.route("/api/co-attainment", methods=["GET"])
def get_co_attainment():
    """
    For each course outcome, compute attainment level based on
    how many students scored >= 60% of max_marks in that course.
    Attainment levels: 3 (>=70%), 2 (>=60%), 1 (>=50%), 0 (<50%)
    """
    course_code = request.args.get("course_code")
    cos = DB["course_outcomes"]
    if course_code:
        cos = [c for c in cos if c.get("course_code") == course_code]
    if not cos:
        return ok([])

    # Pre-group marks by course_code
    marks_by_course = {}
    for m in DB["marks"]:
        cc = m.get("course_code", "")
        if cc not in marks_by_course:
            marks_by_course[cc] = []
        marks_by_course[cc].append(m)

    result = []
    for co in cos:
        cc       = co.get("course_code", "")
        co_marks = marks_by_course.get(cc, [])
        if not co_marks:
            result.append({**co, "attainment_level": 0, "students_assessed": 0,
                           "students_passed": 0, "attainment_pct": 0.0})
            continue
        max_m    = float(co_marks[0].get("max_marks", 50) or 50)
        threshold_60 = max_m * 0.60
        passed   = sum(1 for m in co_marks if float(m.get("total", 0) or 0) >= threshold_60)
        pct      = round(passed / len(co_marks) * 100, 1)
        level    = 3 if pct >= 70 else (2 if pct >= 60 else (1 if pct >= 50 else 0))
        result.append({
            **co,
            "attainment_level":   level,
            "students_assessed":  len(co_marks),
            "students_passed":    passed,
            "attainment_pct":     pct,
        })
    return ok(result)


if __name__ == "__main__":
    _debug = os.environ.get("FLASK_DEBUG", "false").lower() == "true"
    _host  = os.environ.get("FLASK_HOST", "127.0.0.1")
    _port  = int(os.environ.get("FLASK_PORT", "5000"))
    print(f"[>>] CampusVerse AI+ running -> http://{_host}:{_port}")
    print("     Frontend         -> http://localhost:5173")
    app.run(debug=_debug, host=_host, port=_port)
