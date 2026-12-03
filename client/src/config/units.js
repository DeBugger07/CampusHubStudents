/**
 * Every module of CampusHub.
 * - "reference" units are built by the instructor and are the pattern to copy.
 * - The other 20 are built by student teams during the lecture.
 *
 * A unit goes "live" automatically as soon as its folder src/features/<slug>/index.jsx exists.
 * Nobody needs to edit this file or the router to add a page.
 */

export const DIFFICULTY = {
  EASY: 'Easy',
  MEDIUM: 'Medium',
  HARD: 'Hard',
};

export const AREAS = [
  'Overview',
  'Reference units',
  'Academics',
  'Examinations',
  'Finance',
  'Library',
  'Campus life',
  'Placements',
  'Communication',
];

export const UNITS = [
  {
    slug: 'dashboard',
    name: 'Dashboard',
    area: 'Overview',
    icon: 'LayoutDashboard',
    isReference: true,
  },
  {
    slug: 'departments',
    name: 'Departments',
    area: 'Reference units',
    icon: 'Building2',
    isReference: true,
    difficulty: DIFFICULTY.EASY,
    summary: 'Simple CRUD reference: copy this shape for an easy unit.',
  },
  {
    slug: 'students',
    name: 'Students',
    area: 'Reference units',
    icon: 'GraduationCap',
    isReference: true,
    difficulty: DIFFICULTY.HARD,
    summary: 'Rich reference: search, filters, paging and business rules in the entity.',
  },

  // ---------------- Academics ----------------
  {
    team: 1,
    slug: 'courses',
    name: 'Courses',
    area: 'Academics',
    icon: 'BookOpen',
    difficulty: DIFFICULTY.EASY,
    summary: 'Degree programmes offered by a department (e.g. MCA, 2 years).',
    fields: [
      'Name (required, max 100)',
      'Code (letters, unique, e.g. MCA)',
      'DurationInSemesters (1–10)',
      'DepartmentId (must exist)',
      'TotalSeats (1–500)',
    ],
    rule: 'Code must be unique → 409 Conflict.',
    stretch: 'Block deleting a course that has students.',
  },
  {
    team: 2,
    slug: 'subjects',
    name: 'Subjects',
    area: 'Academics',
    icon: 'Library',
    difficulty: DIFFICULTY.EASY,
    summary: 'Subjects taught in a semester (e.g. Data Structures, 4 credits).',
    fields: [
      'Name (required)',
      'Code (e.g. MCA201, unique)',
      'Credits (1–6)',
      'Semester (1–8)',
      'DepartmentId (must exist)',
      'IsElective (bool)',
    ],
    rule: 'A semester cannot exceed 30 total credits in one department.',
    stretch: 'Filter subjects by department and semester.',
  },
  {
    team: 3,
    slug: 'faculty',
    name: 'Faculty',
    area: 'Academics',
    icon: 'UserRoundCheck',
    difficulty: DIFFICULTY.MEDIUM,
    summary: 'Teaching staff and their designation.',
    fields: [
      'FullName (required)',
      'Email (valid, unique)',
      'Designation (enum: AssistantProfessor, AssociateProfessor, Professor)',
      'DepartmentId (must exist)',
      'JoiningDate (not in the future)',
    ],
    rule: 'Email must be unique; joining date cannot be in the future.',
    stretch: 'Show years of experience computed from JoiningDate.',
  },
  {
    team: 4,
    slug: 'classrooms',
    name: 'Classrooms',
    area: 'Academics',
    icon: 'School',
    difficulty: DIFFICULTY.EASY,
    summary: 'Rooms and labs available for lectures.',
    fields: [
      'RoomNumber (e.g. B-204, unique)',
      'Block (required)',
      'Capacity (10–300)',
      'Type (enum: Lecture, Lab, Seminar)',
      'HasProjector (bool)',
    ],
    rule: 'Labs cannot have capacity above 60.',
    stretch: 'Filter by type and minimum capacity.',
  },
  {
    team: 5,
    slug: 'timetable',
    name: 'Timetable',
    entity: 'TimetableSlot',
    area: 'Academics',
    icon: 'CalendarClock',
    difficulty: DIFFICULTY.HARD,
    summary: 'Weekly lecture slots: which subject, which room, when.',
    fields: [
      'SubjectName (text for now)',
      'RoomNumber (text for now)',
      'Day (enum: Monday–Saturday)',
      'StartTime / EndTime (TimeOnly)',
      'FacultyName (text for now)',
    ],
    rule: 'EndTime after StartTime, and no two slots in the same room may overlap on the same day.',
    stretch: 'After merge: replace text fields with SubjectId / ClassroomId.',
  },
  {
    team: 6,
    slug: 'attendance',
    name: 'Attendance',
    entity: 'AttendanceRecord',
    area: 'Academics',
    icon: 'ClipboardCheck',
    difficulty: DIFFICULTY.MEDIUM,
    summary: 'Daily attendance per student per subject.',
    fields: [
      'StudentId (must exist)',
      'SubjectName (text for now)',
      'Date (not in the future)',
      'Status (enum: Present, Absent, Late)',
    ],
    rule: 'Only one record per student + subject + date.',
    stretch: 'Show attendance % per student; flag below 75%.',
  },

  // ---------------- Examinations ----------------
  {
    team: 7,
    slug: 'exams',
    name: 'Exams',
    area: 'Examinations',
    icon: 'FileText',
    difficulty: DIFFICULTY.MEDIUM,
    summary: 'Internal and semester-end examinations.',
    fields: [
      'Title (required)',
      'SubjectName (text for now)',
      'Type (enum: Internal, SemesterEnd, Practical)',
      'ExamDate',
      'MaxMarks (10–100)',
      'IsPublished (bool, via action)',
    ],
    rule: 'A published exam cannot be edited or deleted (POST /exams/{id}/publish).',
    stretch: 'Upcoming exams widget for the next 7 days.',
  },
  {
    team: 8,
    slug: 'results',
    name: 'Results',
    area: 'Examinations',
    icon: 'Award',
    difficulty: DIFFICULTY.HARD,
    summary: 'Marks scored by a student in an exam.',
    fields: [
      'StudentId (must exist)',
      'ExamTitle (text for now)',
      'MaxMarks (10–100)',
      'MarksObtained (0..MaxMarks)',
      'Grade (computed: O, A+, A, B+, B, C, F)',
    ],
    rule: 'Marks cannot exceed max marks; grade is computed in the entity, never sent by the client.',
    stretch: 'After merge: link to ExamId and read MaxMarks from the exam.',
  },

  // ---------------- Finance ----------------
  {
    team: 9,
    slug: 'fee-structures',
    name: 'Fee Structures',
    area: 'Finance',
    icon: 'Receipt',
    difficulty: DIFFICULTY.EASY,
    summary: 'Fees per department, semester and academic year.',
    fields: [
      'DepartmentId (must exist)',
      'Semester (1–8)',
      'AcademicYear (e.g. 2026-27)',
      'TuitionFee, ExamFee, LabFee (≥ 0)',
      'Total (computed)',
    ],
    rule: 'Only one fee structure per department + semester + academic year.',
    stretch: 'Show totals formatted as ₹ with Intl.NumberFormat.',
  },
  {
    team: 10,
    slug: 'fee-payments',
    name: 'Fee Payments',
    area: 'Finance',
    icon: 'Wallet',
    difficulty: DIFFICULTY.MEDIUM,
    summary: 'Fee receipts collected from students.',
    fields: [
      'StudentId (must exist)',
      'Amount (> 0)',
      'Mode (enum: Cash, Upi, Card, BankTransfer)',
      'PaidOn',
      'ReceiptNumber (generated, e.g. RCPT-2026-0001)',
      'IsCancelled + CancelReason',
    ],
    rule: 'Payments are never deleted, only cancelled with a reason (POST /fee-payments/{id}/cancel).',
    stretch: 'Total collected this month card.',
  },

  // ---------------- Library ----------------
  {
    team: 11,
    slug: 'library-books',
    name: 'Library Books',
    area: 'Library',
    icon: 'BookMarked',
    difficulty: DIFFICULTY.EASY,
    summary: 'Books in the college library.',
    fields: [
      'Title (required)',
      'Author (required)',
      'Isbn (13 digits, unique)',
      'Category (text)',
      'TotalCopies (1–100)',
      'AvailableCopies (0..TotalCopies)',
    ],
    rule: 'Available copies can never exceed total copies.',
    stretch: 'Search by title, author or ISBN.',
  },
  {
    team: 12,
    slug: 'book-issues',
    name: 'Book Issues',
    area: 'Library',
    icon: 'ArrowLeftRight',
    difficulty: DIFFICULTY.HARD,
    summary: 'Books borrowed and returned by students.',
    fields: [
      'StudentId (must exist)',
      'BookTitle (text for now)',
      'IssuedOn',
      'DueOn (IssuedOn + 14 days)',
      'ReturnedOn (null until returned)',
      'Fine (computed on return)',
    ],
    rule: 'Max 3 open issues per student; fine of ₹5 per late day (POST /book-issues/{id}/return).',
    stretch: 'After merge: link to BookId and update AvailableCopies.',
  },

  // ---------------- Campus life ----------------
  {
    team: 13,
    slug: 'hostel-rooms',
    name: 'Hostel Rooms',
    area: 'Campus life',
    icon: 'BedDouble',
    difficulty: DIFFICULTY.EASY,
    summary: 'Hostel rooms and their sharing type.',
    fields: [
      'Block (e.g. Boys-A)',
      'RoomNumber (unique within block)',
      'Capacity (1–4)',
      'Type (enum: Single, Double, Triple, Quad)',
      'MonthlyRent (≥ 0)',
    ],
    rule: 'Capacity must match the room type (Double = 2, etc.).',
    stretch: 'Group the list by block.',
  },
  {
    team: 14,
    slug: 'hostel-allocations',
    name: 'Hostel Allocations',
    area: 'Campus life',
    icon: 'KeyRound',
    difficulty: DIFFICULTY.HARD,
    summary: 'Which student stays in which room.',
    fields: [
      'StudentId (must exist)',
      'RoomNumber (text for now)',
      'RoomCapacity (1–4)',
      'AllocatedOn',
      'VacatedOn (null while staying)',
    ],
    rule: 'A student can have only one active allocation, and a room cannot exceed its capacity.',
    stretch: 'After merge: link to HostelRoomId.',
  },
  {
    team: 15,
    slug: 'transport-routes',
    name: 'Transport Routes',
    area: 'Campus life',
    icon: 'Bus',
    difficulty: DIFFICULTY.EASY,
    summary: 'College bus routes and stops.',
    fields: [
      'RouteName (required, unique)',
      'BusNumber (e.g. KA-22-F-1234)',
      'DriverName, DriverPhone (10 digits)',
      'Stops (list of strings, at least 2)',
      'YearlyFare (≥ 0)',
    ],
    rule: 'A route needs at least 2 stops and no duplicate stops.',
    stretch: 'Show stops as a mini timeline in the UI.',
  },
  {
    team: 16,
    slug: 'events',
    name: 'Events',
    area: 'Campus life',
    icon: 'PartyPopper',
    difficulty: DIFFICULTY.MEDIUM,
    summary: 'Fests, seminars, hackathons and workshops.',
    fields: [
      'Title (required)',
      'Category (enum: Technical, Cultural, Sports, Seminar)',
      'Venue',
      'StartsAt / EndsAt',
      'MaxParticipants (1–2000)',
    ],
    rule: 'EndsAt must be after StartsAt; an event that has started cannot be edited.',
    stretch: 'Tabs for Upcoming / Past events.',
  },
  {
    team: 17,
    slug: 'event-registrations',
    name: 'Event Registrations',
    area: 'Campus life',
    icon: 'Ticket',
    difficulty: DIFFICULTY.HARD,
    summary: 'Students registering for events.',
    fields: [
      'StudentId (must exist)',
      'EventTitle (text for now)',
      'EventStartsAt',
      'RegisteredOn (set by server)',
      'Status (enum: Registered, Cancelled, Attended)',
    ],
    rule: 'No duplicate registration, and no registration after the event has started.',
    stretch: 'After merge: link to EventId and enforce MaxParticipants.',
  },

  // ---------------- Placements ----------------
  {
    team: 18,
    slug: 'placement-companies',
    name: 'Placement Companies',
    area: 'Placements',
    icon: 'Briefcase',
    difficulty: DIFFICULTY.EASY,
    summary: 'Recruiters visiting the campus.',
    fields: [
      'Name (required, unique)',
      'Industry (text)',
      'Website (valid URL)',
      'HrContactEmail (valid email)',
      'IsActive (bool)',
    ],
    rule: 'Company name must be unique (case-insensitive).',
    stretch: 'Deactivate instead of delete.',
  },
  {
    team: 19,
    slug: 'placement-drives',
    name: 'Placement Drives',
    area: 'Placements',
    icon: 'Rocket',
    difficulty: DIFFICULTY.MEDIUM,
    summary: 'Recruitment drives with eligibility criteria.',
    fields: [
      'CompanyName (text for now)',
      'JobRole (required)',
      'PackageLpa (> 0)',
      'DriveDate (future)',
      'MinCgpa (0–10)',
      'Status (enum: Scheduled, Completed, Cancelled)',
    ],
    rule: 'Drive date must be in the future when scheduled; completed drives cannot be edited.',
    stretch: 'After merge: link to PlacementCompanyId.',
  },

  // ---------------- Communication ----------------
  {
    team: 20,
    slug: 'notices',
    name: 'Notices',
    area: 'Communication',
    icon: 'Megaphone',
    difficulty: DIFFICULTY.MEDIUM,
    summary: 'Announcements on the digital notice board.',
    fields: [
      'Title (required, max 120)',
      'Body (required, max 2000)',
      'Audience (enum: All, Students, Faculty)',
      'PublishedOn',
      'ExpiresOn (after PublishedOn)',
      'IsPinned (bool)',
    ],
    rule: 'At most 3 pinned notices at a time; expired notices are hidden by default.',
    stretch: 'Show pinned notices on the dashboard.',
  },
];

export const STUDENT_UNITS = UNITS.filter((unit) => !unit.isReference);

function toPascalCase(slug) {
  return slug
    .split('-')
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join('');
}

function toSingular(word) {
  if (word.endsWith('ies')) return `${word.slice(0, -3)}y`;
  if (word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1);
  return word;
}

/** C# names for a unit, e.g. fee-payments → { entity: 'FeePayment', folder: 'FeePayments' }. */
export function getCodeNames(unit) {
  const folder = toPascalCase(unit.slug);
  return { entity: unit.entity ?? toSingular(folder), folder };
}

export function findUnit(slug) {
  return UNITS.find((unit) => unit.slug === slug);
}
