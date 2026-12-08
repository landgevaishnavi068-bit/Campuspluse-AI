import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  DEMO_COLLEGE_ID,
  INITIAL_ACTIVITIES,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_ASSIGNMENTS,
  INITIAL_ATTENDANCE,
  INITIAL_AUDIT_LOGS,
  INITIAL_CLASSES,
  INITIAL_CLUBS,
  INITIAL_DEPARTMENTS,
  INITIAL_EVENTS,
  INITIAL_EXAMINATIONS,
  INITIAL_FACULTY,
  INITIAL_NOTIFICATIONS,
  INITIAL_OPPORTUNITIES,
  INITIAL_SETTINGS,
  INITIAL_STUDENTS,
  INITIAL_SUBJECTS,
  INITIAL_TIMETABLE,
} from '../data/campusSeed';
import { firestoreCampusService } from '../services/firestoreService';
import type {
  ActivityItem,
  Announcement,
  Assignment,
  AttendanceRecord,
  AttendanceStatus,
  AuditLog,
  CampusEvent,
  ClassDivision,
  ClubActivity,
  CollegeSettings,
  Department,
  Examination,
  FacultyRecord,
  NotificationItem,
  Opportunity,
  StudentRecord,
  Subject,
  TimetableEntry,
  UserRole,
} from '../types/campus';

interface CampusState {
  students: StudentRecord[];
  faculty: FacultyRecord[];
  departments: Department[];
  classes: ClassDivision[];
  subjects: Subject[];
  timetable: TimetableEntry[];
  attendance: AttendanceRecord[];
  assignments: Assignment[];
  examinations: Examination[];
  announcements: Announcement[];
  events: CampusEvent[];
  clubs: ClubActivity[];
  opportunities: Opportunity[];
  activities: ActivityItem[];
  notifications: NotificationItem[];
  auditLogs: AuditLog[];
  settings: CollegeSettings;
}

interface CampusContextValue extends CampusState {
  addStudent: (student: Omit<StudentRecord, 'id' | 'collegeId'>) => void;
  updateStudent: (id: string, patch: Partial<StudentRecord>) => void;
  deleteStudent: (id: string) => void;
  addFaculty: (fac: Omit<FacultyRecord, 'id' | 'collegeId'>) => void;
  addDepartment: (dept: Omit<Department, 'id' | 'collegeId'>) => void;
  addClass: (cls: Omit<ClassDivision, 'id' | 'collegeId'>) => void;
  addSubject: (subj: Omit<Subject, 'id' | 'collegeId'>) => void;
  addTimetableEntry: (entry: Omit<TimetableEntry, 'id' | 'collegeId'>) => void;
  markAttendanceBatch: (
    date: string,
    classId: string,
    className: string,
    subjectId: string,
    subjectName: string,
    markedBy: string,
    entries: Array<{ studentId: string; studentName: string; admissionNumber: string; status: AttendanceStatus }>
  ) => void;
  addAssignment: (asg: Omit<Assignment, 'id' | 'collegeId'>) => void;
  submitAssignment: (assignmentId: string) => void;
  addAnnouncement: (ann: Omit<Announcement, 'id' | 'collegeId'>) => void;
  addEvent: (evt: Omit<CampusEvent, 'id' | 'collegeId'>) => void;
  toggleEventRsvp: (eventId: string) => void;
  toggleClubJoin: (clubId: string) => void;
  toggleOpportunityApply: (oppId: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (role: UserRole) => void;
  updateSettings: (patch: Partial<CollegeSettings>) => void;
  resetDemoData: () => void;
}

const STORAGE_KEY = 'campuspulse_demo_state_v1';

const defaultState: CampusState = {
  students: INITIAL_STUDENTS,
  faculty: INITIAL_FACULTY,
  departments: INITIAL_DEPARTMENTS,
  classes: INITIAL_CLASSES,
  subjects: INITIAL_SUBJECTS,
  timetable: INITIAL_TIMETABLE,
  attendance: INITIAL_ATTENDANCE,
  assignments: INITIAL_ASSIGNMENTS,
  examinations: INITIAL_EXAMINATIONS,
  announcements: INITIAL_ANNOUNCEMENTS,
  events: INITIAL_EVENTS,
  clubs: INITIAL_CLUBS,
  opportunities: INITIAL_OPPORTUNITIES,
  activities: INITIAL_ACTIVITIES,
  notifications: INITIAL_NOTIFICATIONS,
  auditLogs: INITIAL_AUDIT_LOGS,
  settings: INITIAL_SETTINGS,
};

const CampusContext = createContext<CampusContextValue | undefined>(undefined);

export function CampusProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CampusState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<CampusState>;
        return { ...defaultState, ...parsed };
      }
    } catch {
      // ignore storage issues
    }
    return defaultState;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const appendActivity = (
    prev: CampusState,
    title: string,
    detail: string,
    actor: string,
    type: ActivityItem['type']
  ): ActivityItem[] => {
    const next: ActivityItem = {
      id: `act-${Date.now()}`,
      collegeId: DEMO_COLLEGE_ID,
      title,
      detail,
      timestamp: 'Just now',
      actor,
      type,
    };
    return [next, ...prev.activities].slice(0, 15);
  };

  const addStudent = (student: Omit<StudentRecord, 'id' | 'collegeId'>) => {
    const newStudent: StudentRecord = {
      ...student,
      id: `stu-${Date.now()}`,
      collegeId: DEMO_COLLEGE_ID,
    };
    setState((prev) => ({
      ...prev,
      students: [newStudent, ...prev.students],
      activities: appendActivity(
        prev,
        'New student registered',
        `${newStudent.name} (${newStudent.admissionNumber}) enrolled in ${newStudent.className}.`,
        'Admissions Office',
        'registration'
      ),
    }));
    if (firestoreCampusService.isEnabled()) {
      void firestoreCampusService.upsertStudent(DEMO_COLLEGE_ID, newStudent);
    }
  };

  const updateStudent = (id: string, patch: Partial<StudentRecord>) => {
    setState((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  };

  const deleteStudent = (id: string) => {
    setState((prev) => ({
      ...prev,
      students: prev.students.filter((s) => s.id !== id),
    }));
  };

  const addFaculty = (fac: Omit<FacultyRecord, 'id' | 'collegeId'>) => {
    const newFac: FacultyRecord = {
      ...fac,
      id: `fac-${Date.now()}`,
      collegeId: DEMO_COLLEGE_ID,
    };
    setState((prev) => ({
      ...prev,
      faculty: [newFac, ...prev.faculty],
      activities: appendActivity(
        prev,
        'Faculty member onboarded',
        `${newFac.name} joined ${newFac.departmentName}.`,
        'Academic HR',
        'faculty'
      ),
    }));
  };

  const addDepartment = (dept: Omit<Department, 'id' | 'collegeId'>) => {
    const newDept: Department = {
      ...dept,
      id: `dept-${Date.now()}`,
      collegeId: DEMO_COLLEGE_ID,
    };
    setState((prev) => ({
      ...prev,
      departments: [...prev.departments, newDept],
    }));
    if (firestoreCampusService.isEnabled()) {
      void firestoreCampusService.upsertDepartment(DEMO_COLLEGE_ID, newDept);
    }
  };

  const addClass = (cls: Omit<ClassDivision, 'id' | 'collegeId'>) => {
    const newCls: ClassDivision = {
      ...cls,
      id: `cls-${Date.now()}`,
      collegeId: DEMO_COLLEGE_ID,
    };
    setState((prev) => ({
      ...prev,
      classes: [...prev.classes, newCls],
    }));
  };

  const addSubject = (subj: Omit<Subject, 'id' | 'collegeId'>) => {
    const newSubj: Subject = {
      ...subj,
      id: `sub-${Date.now()}`,
      collegeId: DEMO_COLLEGE_ID,
    };
    setState((prev) => ({
      ...prev,
      subjects: [...prev.subjects, newSubj],
    }));
  };

  const addTimetableEntry = (entry: Omit<TimetableEntry, 'id' | 'collegeId'>) => {
    const newEntry: TimetableEntry = {
      ...entry,
      id: `tt-${Date.now()}`,
      collegeId: DEMO_COLLEGE_ID,
    };
    setState((prev) => ({
      ...prev,
      timetable: [...prev.timetable, newEntry],
    }));
  };

  const markAttendanceBatch = (
    date: string,
    classId: string,
    className: string,
    subjectId: string,
    subjectName: string,
    markedBy: string,
    entries: Array<{ studentId: string; studentName: string; admissionNumber: string; status: AttendanceStatus }>
  ) => {
    setState((prev) => {
      const remaining = prev.attendance.filter(
        (r) => !(r.date === date && r.classId === classId && r.subjectId === subjectId)
      );
      const nextRecords: AttendanceRecord[] = entries.map((e) => ({
        id: `att-${date}-${subjectId}-${e.studentId}`,
        collegeId: DEMO_COLLEGE_ID,
        date,
        studentId: e.studentId,
        studentName: e.studentName,
        admissionNumber: e.admissionNumber,
        classId,
        className,
        subjectId,
        subjectName,
        status: e.status,
        markedBy,
      }));
      return {
        ...prev,
        attendance: [...nextRecords, ...remaining],
        activities: appendActivity(
          prev,
          `Attendance recorded for ${className}`,
          `${markedBy} logged ${entries.length} records for ${subjectName} (${date}).`,
          markedBy,
          'attendance'
        ),
      };
    });
  };

  const addAssignment = (asg: Omit<Assignment, 'id' | 'collegeId'>) => {
    const newAsg: Assignment = {
      ...asg,
      id: `asg-${Date.now()}`,
      collegeId: DEMO_COLLEGE_ID,
    };
    setState((prev) => ({
      ...prev,
      assignments: [newAsg, ...prev.assignments],
      activities: appendActivity(
        prev,
        'Assignment published',
        `${newAsg.title} for ${newAsg.className} (Due ${newAsg.dueDate}).`,
        newAsg.facultyName,
        'assignment'
      ),
    }));
  };

  const submitAssignment = (assignmentId: string) => {
    setState((prev) => ({
      ...prev,
      assignments: prev.assignments.map((a) =>
        a.id === assignmentId && !a.studentSubmitted
          ? { ...a, studentSubmitted: true, submittedCount: a.submittedCount + 1 }
          : a
      ),
    }));
  };

  const addAnnouncement = (ann: Omit<Announcement, 'id' | 'collegeId'>) => {
    const newAnn: Announcement = {
      ...ann,
      id: `ann-${Date.now()}`,
      collegeId: DEMO_COLLEGE_ID,
    };
    setState((prev) => ({
      ...prev,
      announcements: [newAnn, ...prev.announcements],
      activities: appendActivity(
        prev,
        'Campus announcement posted',
        newAnn.title,
        newAnn.authorName,
        'system'
      ),
    }));
  };

  const addEvent = (evt: Omit<CampusEvent, 'id' | 'collegeId'>) => {
    const newEvt: CampusEvent = {
      ...evt,
      id: `evt-${Date.now()}`,
      collegeId: DEMO_COLLEGE_ID,
    };
    setState((prev) => ({
      ...prev,
      events: [...prev.events, newEvt].sort((a, b) => a.date.localeCompare(b.date)),
    }));
  };

  const toggleEventRsvp = (eventId: string) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.map((e) =>
        e.id === eventId
          ? {
              ...e,
              userRsvped: !e.userRsvped,
              rsvpCount: e.userRsvped ? Math.max(0, e.rsvpCount - 1) : e.rsvpCount + 1,
            }
          : e
      ),
    }));
  };

  const toggleClubJoin = (clubId: string) => {
    setState((prev) => ({
      ...prev,
      clubs: prev.clubs.map((c) =>
        c.id === clubId
          ? {
              ...c,
              joined: !c.joined,
              membersCount: c.joined ? Math.max(0, c.membersCount - 1) : c.membersCount + 1,
            }
          : c
      ),
    }));
  };

  const toggleOpportunityApply = (oppId: string) => {
    setState((prev) => ({
      ...prev,
      opportunities: prev.opportunities.map((o) =>
        o.id === oppId ? { ...o, applied: !o.applied } : o
      ),
    }));
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const markAllNotificationsRead = (role: UserRole) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.targetRoles.includes(role) ? { ...n, read: true } : n
      ),
    }));
  };

  const updateSettings = (patch: Partial<CollegeSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const resetDemoData = () => {
    setState(defaultState);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <CampusContext.Provider
      value={{
        ...state,
        addStudent,
        updateStudent,
        deleteStudent,
        addFaculty,
        addDepartment,
        addClass,
        addSubject,
        addTimetableEntry,
        markAttendanceBatch,
        addAssignment,
        submitAssignment,
        addAnnouncement,
        addEvent,
        toggleEventRsvp,
        toggleClubJoin,
        toggleOpportunityApply,
        markNotificationRead,
        markAllNotificationsRead,
        updateSettings,
        resetDemoData,
      }}
    >
      {children}
    </CampusContext.Provider>
  );
}

export function useCampus() {
  const ctx = useContext(CampusContext);
  if (!ctx) throw new Error('useCampus must be used within CampusProvider');
  return ctx;
}
