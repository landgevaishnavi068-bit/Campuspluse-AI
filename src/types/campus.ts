export type UserRole = 'admin' | 'faculty' | 'student';

export type AcademicStatus = 'Excellent' | 'Good' | 'At Risk' | 'Probation';
export type AttendanceStatus = 'Present' | 'Absent' | 'Late' | 'Half Day';

export interface UserProfile {
  uid: string;
  collegeId: string;
  collegeName: string;
  name: string;
  email: string;
  role: UserRole;
  designation: string;
  departmentId: string;
  departmentName: string;
  avatarKey?: string;
  phone?: string;
  bio?: string;
  admissionNumber?: string;
  classId?: string;
  className?: string;
  assignedClassIds?: string[];
  assignedSubjectIds?: string[];
}

export interface StudentRecord {
  id: string;
  collegeId: string;
  admissionNumber: string;
  name: string;
  email: string;
  departmentId: string;
  departmentName: string;
  classId: string;
  className: string;
  semester: number;
  attendancePercentage: number;
  cgpa: number;
  status: AcademicStatus;
  avatarKey?: string;
  guardianPhone: string;
  enrolledDate: string;
  creditsCompleted: number;
  totalCredits: number;
}

export interface FacultyRecord {
  id: string;
  collegeId: string;
  employeeId: string;
  name: string;
  email: string;
  designation: string;
  departmentId: string;
  departmentName: string;
  assignedClassIds: string[];
  assignedSubjectIds: string[];
  officeRoom: string;
  joinedDate: string;
  avatarKey?: string;
  status: 'Active' | 'On Leave';
}

export interface Department {
  id: string;
  collegeId: string;
  code: string;
  name: string;
  headOfDepartment: string;
  facultyCount: number;
  studentCount: number;
  activeCourses: number;
  building: string;
}

export interface ClassDivision {
  id: string;
  collegeId: string;
  name: string;
  departmentId: string;
  departmentName: string;
  semester: number;
  division: string;
  advisorName: string;
  studentCount: number;
  roomNumber: string;
}

export interface Subject {
  id: string;
  collegeId: string;
  code: string;
  name: string;
  departmentId: string;
  departmentName: string;
  classId: string;
  className: string;
  facultyId: string;
  facultyName: string;
  credits: number;
  weeklyHours: number;
  averageScore: number;
}

export interface TimetableEntry {
  id: string;
  collegeId: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';
  startTime: string;
  endTime: string;
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  classId: string;
  className: string;
  facultyId: string;
  facultyName: string;
  room: string;
  type: 'Lecture' | 'Lab' | 'Seminar';
}

export interface AttendanceRecord {
  id: string;
  collegeId: string;
  date: string;
  studentId: string;
  studentName: string;
  admissionNumber: string;
  classId: string;
  className: string;
  subjectId: string;
  subjectName: string;
  status: AttendanceStatus;
  markedBy: string;
}

export interface Assignment {
  id: string;
  collegeId: string;
  title: string;
  description: string;
  subjectId: string;
  subjectName: string;
  classId: string;
  className: string;
  facultyId: string;
  facultyName: string;
  dueDate: string;
  maxMarks: number;
  totalStudents: number;
  submittedCount: number;
  studentSubmitted?: boolean;
  studentScore?: number;
  status: 'Open' | 'Due Soon' | 'Closed';
}

export interface Examination {
  id: string;
  collegeId: string;
  title: string;
  subjectCode: string;
  subjectName: string;
  classId: string;
  className: string;
  date: string;
  time: string;
  room: string;
  maxMarks: number;
  type: 'Midterm' | 'Final' | 'Practical';
  status: 'Scheduled' | 'Completed' | 'Results Published';
}

export interface Announcement {
  id: string;
  collegeId: string;
  title: string;
  summary: string;
  content: string;
  authorName: string;
  authorRole: string;
  authorAvatarKey?: string;
  category: 'Academic' | 'Administration' | 'Examination' | 'Campus Life';
  publishedDate: string;
  targetRoles: UserRole[];
  pinned?: boolean;
}

export interface CampusEvent {
  id: string;
  collegeId: string;
  title: string;
  description: string;
  date: string;
  time: string;
  organizer: string;
  venue: string;
  category: 'Workshop' | 'Symposium' | 'Cultural' | 'Sports' | 'Career';
  accentColor: 'teal' | 'blue' | 'purple' | 'amber';
  rsvpCount: number;
  userRsvped?: boolean;
}

export interface ClubActivity {
  id: string;
  collegeId: string;
  name: string;
  category: string;
  leadName: string;
  membersCount: number;
  meetingSchedule: string;
  description: string;
  joined?: boolean;
}

export interface Opportunity {
  id: string;
  collegeId: string;
  title: string;
  organization: string;
  type: 'Internship' | 'Research' | 'Hackathon' | 'Scholarship';
  deadline: string;
  stipendOrPrize: string;
  location: string;
  applied?: boolean;
}

export interface ActivityItem {
  id: string;
  collegeId: string;
  title: string;
  detail: string;
  timestamp: string;
  actor: string;
  type: 'registration' | 'faculty' | 'attendance' | 'assignment' | 'system';
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  category: 'academic' | 'attendance' | 'event' | 'system';
  targetRoles: UserRole[];
}

export interface AuditLog {
  id: string;
  collegeId: string;
  action: string;
  actor: string;
  role: UserRole;
  resource: string;
  timestamp: string;
  outcome: 'Success' | 'Denied';
}

export interface CollegeSettings {
  collegeId: string;
  collegeName: string;
  shortCode: string;
  academicYear: string;
  currentTerm: string;
  attendanceThreshold: number;
  timezone: string;
  aiAssistantEnabled: boolean;
}

export interface PulseChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  content: string;
  timestamp: string;
  mode?: 'live-ai' | 'deterministic' | 'error';
  model?: string;
  verifiedFacts?: string[];
  authorizedScope?: string;
}
