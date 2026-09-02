/**
 * CampusVerse AI+ — Centralized API Client
 * All fetch calls go through here so the base URL is one place.
 */

const BASE = "/api"

async function request(method, path, body = null) {
  const opts = {
    method,
    headers: { "Content-Type": "application/json" },
  }
  if (body) opts.body = JSON.stringify(body)

  const res  = await fetch(`${BASE}${path}`, opts)
  const json = await res.json()

  if (!json.success) throw new Error(json.error || "Request failed")
  return json.data
}

const api = {
  get:    (path)        => request("GET",    path),
  post:   (path, body)  => request("POST",   path, body),
  put:    (path, body)  => request("PUT",    path, body),
  delete: (path)        => request("DELETE", path),

  // ── Auth ──────────────────────────────────
  login: (email, password, role) =>
    request("POST", "/auth/login", { email, password, role }),

  // ── Students ──────────────────────────────
  getStudents:  (params = {}) => request("GET", "/students?" + new URLSearchParams(params))
                                   .then(d => d),   // returns paginated {items,total,page}
  getStudent:        (id) => request("GET", `/students/${id}`),
  getStudentProfile:  (id) => request("GET", `/students/${id}/profile`),
  addStudent:   (body)        => request("POST",   "/students", body),
  updateStudent:(id, body)    => request("PUT",    `/students/${id}`, body),
  deleteStudent:(id)          => request("DELETE", `/students/${id}`),

  // ── Faculty ───────────────────────────────
  getFaculty:   (params = {}) => request("GET", "/faculty?" + new URLSearchParams(params)),
  getFacultyOne:(id)          => request("GET", `/faculty/${id}`),
  addFaculty:   (body)        => request("POST",   "/faculty", body),
  updateFaculty:(id, body)    => request("PUT",    `/faculty/${id}`, body),
  deleteFaculty:(id)          => request("DELETE", `/faculty/${id}`),

  // ── Departments ───────────────────────────
  getDepartments: ()          => request("GET", "/departments"),
  addDept:        (body)      => request("POST", "/departments", body),
  updateDept:     (id, body)  => request("PUT",  `/departments/${id}`, body),

  // ── Courses ───────────────────────────────
  getCourses:   (params = {}) => request("GET", "/courses?" + new URLSearchParams(params)),
  addCourse:    (body)        => request("POST",  "/courses", body),
  updateCourse: (id, body)    => request("PUT",   `/courses/${id}`, body),

  // ── Classrooms ────────────────────────────
  getClassrooms:      (params = {}) => request("GET", "/classrooms?" + new URLSearchParams(params)),
  getFreeClassrooms:  ()            => request("GET", "/classrooms/available"),
  addClassroom:       (body)        => request("POST",   "/classrooms", body),
  updateClassroom:    (id, body)    => request("PUT",    `/classrooms/${id}`, body),
  deleteClassroom:    (id)          => request("DELETE", `/classrooms/${id}`),

  // ── Timetable ─────────────────────────────
  getTimetable: (params = {}) => request("GET", "/timetable?" + new URLSearchParams(params)),
  addTimetable: (body)        => request("POST",   "/timetable", body),
  updateTimetable:(id, body)  => request("PUT",    `/timetable/${id}`, body),
  deleteTimetable:(id)        => request("DELETE", `/timetable/${id}`),

  // ── Attendance ────────────────────────────
  getAttendance:        (params = {}) => request("GET", "/attendance?" + new URLSearchParams(params)),
  getStudentAttendance: (sid)         => request("GET", `/attendance/student/${sid}`),
  getCourseAttendance:  (cid)         => request("GET", `/attendance/course/${cid}`),
  getAttendanceBelow75: (params = {}) => request("GET", "/attendance/below75?" + new URLSearchParams(params)),
  addAttendance:        (body)        => request("POST", "/attendance", body),
  updateAttendance:     (id, body)    => request("PUT",  `/attendance/${id}`, body),

  // ── Marks ─────────────────────────────────
  getMarks:        (params = {}) => request("GET", "/marks?" + new URLSearchParams(params)),
  getStudentMarks: (sid)         => request("GET", `/marks/student/${sid}`),
  getCourseMarks:  (cid)         => request("GET", `/marks/course/${cid}`),
  addMarks:        (body)        => request("POST", "/marks", body),
  updateMarks:     (id, body)    => request("PUT",  `/marks/${id}`, body),

  // ── Course Outcomes ───────────────────────
  getCOs:       (params = {}) => request("GET", "/course-outcomes?" + new URLSearchParams(params)),
  getCourseCOs: (cid)         => request("GET", `/course-outcomes/course/${cid}`),
  addCO:        (body)        => request("POST", "/course-outcomes", body),
  updateCO:     (id, body)    => request("PUT",  `/course-outcomes/${id}`, body),

  // ── Library ───────────────────────────────
  getBooks:           (params = {}) => request("GET", "/library/books?" + new URLSearchParams(params)),
  getLibrarySeats:    ()            => request("GET", "/library/seats"),
  getLibraryOccupancy:()            => request("GET", "/library/occupancy"),
  getTransactions:    (params = {}) => request("GET", "/library/transactions?" + new URLSearchParams(params)),
  updateLibrarySeat:  (id, body)    => request("PUT", `/library/seats/${id}`, body),

  // ── Canteens ──────────────────────────────
  getCanteens:   ()          => request("GET", "/canteens"),
  getCanteen:    (id)        => request("GET", `/canteens/${id}`),
  updateCanteen: (id, body)  => request("PUT", `/canteens/${id}`, body),

  // ── Occupancy ─────────────────────────────
  getOccupancy:          ()          => request("GET", "/occupancy"),
  getClassroomOccupancy: ()          => request("GET", "/occupancy/classrooms"),
  getLibraryOcc:         ()          => request("GET", "/occupancy/library"),
  getCanteenOcc:         ()          => request("GET", "/occupancy/canteens"),
  updateOccupancy:       (id, body)  => request("PUT", `/occupancy/${id}`, body),

  // ── Clubs ─────────────────────────────────
  getClubs:      (params = {}) => request("GET", "/clubs?" + new URLSearchParams(params)),
  getClub:       (id)          => request("GET", `/clubs/${id}`),
  addClub:       (body)        => request("POST",   "/clubs", body),
  updateClub:    (id, body)    => request("PUT",    `/clubs/${id}`, body),
  deleteClub:    (id)          => request("DELETE", `/clubs/${id}`),
  getMemberships:(params = {}) => request("GET", "/club-memberships?" + new URLSearchParams(params)),
  joinClub:      (body)        => request("POST", "/club-memberships", body),

  // ── Events ────────────────────────────────
  getEvents:    (params = {}) => request("GET", "/events?" + new URLSearchParams(params)),
  getEvent:     (id)          => request("GET", `/events/${id}`),
  addEvent:     (body)        => request("POST",   "/events", body),
  updateEvent:  (id, body)    => request("PUT",    `/events/${id}`, body),
  deleteEvent:  (id)          => request("DELETE", `/events/${id}`),

  // ── Research ──────────────────────────────
  getResearch:    (params = {}) => request("GET", "/research?" + new URLSearchParams(params)),
  addResearch:    (body)        => request("POST", "/research", body),
  updateResearch: (id, body)    => request("PUT",  `/research/${id}`, body),

  // ── Buildings (Digital Twin) ──────────────
  getBuildings:         ()    => request("GET", "/buildings"),
  getBuildingOccupancy: (id)  => request("GET", `/buildings/${id}/occupancy`),

  // ── Notifications ─────────────────────────
  getNotifications:     (params = {}) => request("GET", "/notifications?" + new URLSearchParams(params)),
  getUserNotifications: (uid, role)   => request("GET", `/notifications/user/${uid}?role=${role}`),
  addNotification:      (body)        => request("POST",   "/notifications", body),
  updateNotification:   (id, body)    => request("PUT",    `/notifications/${id}`, body),
  deleteNotification:   (id)          => request("DELETE", `/notifications/${id}`),
  markNotifRead:        (id, uid)     => request("PUT",    `/notifications/${id}`, { mark_read_by: uid }),

  // ── Analytics ─────────────────────────────
  getAnalyticsDashboard:  () => request("GET", "/analytics/dashboard"),
  getAnalyticsAttendance: () => request("GET", "/analytics/attendance"),
  getAnalyticsMarks:      () => request("GET", "/analytics/marks"),
  getAnalyticsOccupancy:  () => request("GET", "/analytics/occupancy"),

  // ── Notifications ─────────────────────────
  getNotifications:     (params = {}) => request("GET", "/notifications?" + new URLSearchParams(params)),
  getUserNotifications: (uid, role)   => request("GET", `/notifications/user/${uid}?role=${role}`),
  addNotification:      (body)        => request("POST",   "/notifications", body),
  updateNotification:   (id, body)    => request("PUT",    `/notifications/${id}`, body),
  deleteNotification:   (id)          => request("DELETE", `/notifications/${id}`),
  markNotifRead:        (id, uid)     => request("PUT",    `/notifications/${id}`, { mark_read_by: uid }),
  getOpportunities:       ()    => request("GET", "/opportunities"),
  getRecommended:         (sid) => request("GET", `/opportunities/recommended/${sid}`),

  // ── Simulator ─────────────────────────────
  simulateCrowd:       (body) => request("POST", "/simulator/crowd", body),
  simulateRoomDemand:  (body) => request("POST", "/simulator/room-demand", body),
  simulateResources:   (body) => request("POST", "/simulator/resource-utilization", body),

  // ── CampusVerse Genie ─────────────────────
  genieChat:   (message, userId, role) => request("POST", "/campusverse/chat", { message, user_id: userId, role }),
  getCampusMap:()                      => request("GET",  "/campusverse/map"),

  // ── Health ────────────────────────────────
  health: () => request("GET", "/health"),
}

export default api
