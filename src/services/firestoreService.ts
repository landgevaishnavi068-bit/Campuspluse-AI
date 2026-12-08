import {
  collection,
  doc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  limit,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';
import type {
  Announcement,
  Assignment,
  AttendanceRecord,
  CampusEvent,
  ClassDivision,
  Department,
  StudentRecord,
  Subject,
  TimetableEntry,
  UserProfile,
} from '../types/campus';

/**
 * Multi-tenant Firestore path helpers matching:
 * colleges/{collegeId}/{collectionName}/{docId}
 */
export function collegeCollectionPath(collegeId: string, name: string): string {
  return `colleges/${collegeId}/${name}`;
}

export const firestoreCampusService = {
  isEnabled: (): boolean => isFirebaseConfigured && db !== null,

  async fetchCollection<T>(collegeId: string, collectionName: string, maxRows = 100): Promise<T[]> {
    if (!db) return [];
    const ref = collection(db, 'colleges', collegeId, collectionName);
    const snap = await getDocs(query(ref, limit(maxRows)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) }) as T);
  },

  async saveUserProfile(collegeId: string, profile: UserProfile): Promise<void> {
    if (!db) return;
    await setDoc(doc(db, 'colleges', collegeId, 'users', profile.uid), profile, { merge: true });
  },

  async upsertStudent(collegeId: string, student: StudentRecord): Promise<void> {
    if (!db) return;
    await setDoc(doc(db, 'colleges', collegeId, 'users', student.id), student, { merge: true });
  },

  async upsertDepartment(collegeId: string, dept: Department): Promise<void> {
    if (!db) return;
    await setDoc(doc(db, 'colleges', collegeId, 'departments', dept.id), dept, { merge: true });
  },

  async upsertClass(collegeId: string, cls: ClassDivision): Promise<void> {
    if (!db) return;
    await setDoc(doc(db, 'colleges', collegeId, 'classes', cls.id), cls, { merge: true });
  },

  async upsertSubject(collegeId: string, subject: Subject): Promise<void> {
    if (!db) return;
    await setDoc(doc(db, 'colleges', collegeId, 'subjects', subject.id), subject, { merge: true });
  },

  async saveAttendanceRecord(collegeId: string, record: AttendanceRecord): Promise<void> {
    if (!db) return;
    await setDoc(doc(db, 'colleges', collegeId, 'attendanceRecords', record.id), record, { merge: true });
  },

  async upsertTimetableEntry(collegeId: string, entry: TimetableEntry): Promise<void> {
    if (!db) return;
    await setDoc(doc(db, 'colleges', collegeId, 'timetables', entry.id), entry, { merge: true });
  },

  async upsertAssignment(collegeId: string, assignment: Assignment): Promise<void> {
    if (!db) return;
    await setDoc(doc(db, 'colleges', collegeId, 'assignments', assignment.id), assignment, { merge: true });
  },

  async upsertAnnouncement(collegeId: string, announcement: Announcement): Promise<void> {
    if (!db) return;
    await setDoc(doc(db, 'colleges', collegeId, 'announcements', announcement.id), announcement, { merge: true });
  },

  async upsertEvent(collegeId: string, event: CampusEvent): Promise<void> {
    if (!db) return;
    await setDoc(doc(db, 'colleges', collegeId, 'events', event.id), event, { merge: true });
  },

  async updateDocument(
    collegeId: string,
    collectionName: string,
    docId: string,
    patch: Record<string, unknown>
  ): Promise<void> {
    if (!db) return;
    await updateDoc(doc(db, 'colleges', collegeId, collectionName, docId), patch);
  },

  async deleteDocument(collegeId: string, collectionName: string, docId: string): Promise<void> {
    if (!db) return;
    await deleteDoc(doc(db, 'colleges', collegeId, collectionName, docId));
  },
};
