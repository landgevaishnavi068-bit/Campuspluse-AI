import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import {
  DEMO_COLLEGE_ID,
  DEMO_USERS,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_ASSIGNMENTS,
  INITIAL_CLASSES,
  INITIAL_DEPARTMENTS,
  INITIAL_EVENTS,
  INITIAL_FACULTY,
  INITIAL_STUDENTS,
  INITIAL_SUBJECTS,
  INITIAL_TIMETABLE,
  ATTENDANCE_OVERVIEW_PERIODS,
} from './src/data/campusSeed.ts';
import type { UserRole } from './src/types/campus.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

interface PulseRequestBody {
  message?: string;
  history?: Array<{ sender: 'user' | 'assistant'; content: string }>;
  role?: UserRole;
  userId?: string;
  collegeId?: string;
}

function buildAuthorizedCampusContext(role: UserRole, userId: string, collegeId: string) {
  if (collegeId !== DEMO_COLLEGE_ID) {
    return {
      authorizedScope: `Restricted to college ${collegeId}`,
      verifiedFacts: ['No matching institutional records found for this college ID.'],
      structuredData: {},
    };
  }

  const publicAnnouncements = INITIAL_ANNOUNCEMENTS.filter((a) => a.targetRoles.includes(role)).map((a) => ({
    title: a.title,
    category: a.category,
    publishedDate: a.publishedDate,
    summary: a.summary,
  }));

  const upcomingEvents = INITIAL_EVENTS.map((e) => ({
    title: e.title,
    date: e.date,
    time: e.time,
    venue: e.venue,
    organizer: e.organizer,
  }));

  if (role === 'student') {
    const student = INITIAL_STUDENTS.find((s) => s.email === DEMO_USERS.student.email) || INITIAL_STUDENTS[0];
    const studentAssignments = INITIAL_ASSIGNMENTS.filter((a) => a.classId === student.classId);
    const pendingAssignments = studentAssignments.filter((a) => !a.studentSubmitted && a.status !== 'Closed');
    const studentTimetable = INITIAL_TIMETABLE.filter((t) => t.classId === student.classId);

    const verifiedFacts = [
      `Student: ${student.name} (${student.admissionNumber}) · Class ${student.className}`,
      `Verified Attendance: ${student.attendancePercentage.toFixed(1)}% (Threshold: 75.0%)`,
      `Current CGPA: ${student.cgpa.toFixed(2)} · Credits: ${student.creditsCompleted}/${student.totalCredits}`,
      `Pending Assignments: ${pendingAssignments.length} (${pendingAssignments.map((a) => `${a.title} due ${a.dueDate}`).join('; ') || 'None'})`,
      `Announcements Visible: ${publicAnnouncements.length} · Upcoming Events: ${upcomingEvents.length}`,
    ];

    return {
      authorizedScope: `Student private scope (${student.name}, Class ${student.className} only — other students' private records excluded)`,
      verifiedFacts,
      structuredData: {
        studentProfile: {
          name: student.name,
          admissionNumber: student.admissionNumber,
          className: student.className,
          attendancePercentage: student.attendancePercentage,
          cgpa: student.cgpa,
          status: student.status,
        },
        pendingAssignments,
        allClassAssignments: studentAssignments,
        timetable: studentTimetable,
        announcements: publicAnnouncements,
        upcomingEvents,
      },
    };
  }

  if (role === 'faculty') {
    const faculty = INITIAL_FACULTY.find((f) => f.id === userId) || INITIAL_FACULTY[0];
    const assignedClasses = INITIAL_CLASSES.filter((c) => faculty.assignedClassIds.includes(c.id));
    const assignedSubjects = INITIAL_SUBJECTS.filter((s) => faculty.assignedSubjectIds.includes(s.id));
    const supervisedStudents = INITIAL_STUDENTS.filter((s) => faculty.assignedClassIds.includes(s.classId));
    const below75Students = supervisedStudents
      .filter((s) => s.attendancePercentage < 75)
      .map((s) => ({
        name: s.name,
        admissionNumber: s.admissionNumber,
        className: s.className,
        attendancePercentage: s.attendancePercentage,
      }));
    const facultyAssignments = INITIAL_ASSIGNMENTS.filter((a) => faculty.assignedClassIds.includes(a.classId));
    const facultyTimetable = INITIAL_TIMETABLE.filter((t) => t.facultyId === faculty.id);

    const avgAttendance =
      supervisedStudents.reduce((acc, s) => acc + s.attendancePercentage, 0) /
      Math.max(1, supervisedStudents.length);
    const avgCgpa =
      supervisedStudents.reduce((acc, s) => acc + s.cgpa, 0) / Math.max(1, supervisedStudents.length);

    const verifiedFacts = [
      `Faculty: ${faculty.name} (${faculty.designation}, ${faculty.departmentName})`,
      `Assigned Classes: ${assignedClasses.map((c) => c.name).join(', ')} (${supervisedStudents.length} tracked students in sample)`,
      `Deterministic Mean Attendance (assigned classes): ${avgAttendance.toFixed(1)}% · Mean CGPA: ${avgCgpa.toFixed(2)}`,
      `Students Below 75% in Assigned Classes: ${below75Students.length} (${below75Students.map((s) => `${s.name} ${s.attendancePercentage}%`).join(', ') || 'None'})`,
      `Active Assignments: ${facultyAssignments.length} · Subjects: ${assignedSubjects.map((s) => `${s.code} (Avg ${s.averageScore}%)`).join(', ')}`,
    ];

    return {
      authorizedScope: `Faculty teaching scope (${faculty.name} — restricted to classes ${assignedClasses.map((c) => c.name).join(', ')})`,
      verifiedFacts,
      structuredData: {
        facultyProfile: {
          name: faculty.name,
          designation: faculty.designation,
          department: faculty.departmentName,
        },
        assignedClasses,
        assignedSubjects,
        supervisedStudentSummary: {
          count: supervisedStudents.length,
          meanAttendance: Number(avgAttendance.toFixed(1)),
          meanCgpa: Number(avgCgpa.toFixed(2)),
          below75Threshold: below75Students,
        },
        assignments: facultyAssignments,
        timetable: facultyTimetable,
        announcements: publicAnnouncements,
        upcomingEvents,
      },
    };
  }

  // Admin scope (restricted to own college)
  const below75All = INITIAL_STUDENTS.filter((s) => s.attendancePercentage < 75).map((s) => ({
    name: s.name,
    admissionNumber: s.admissionNumber,
    className: s.className,
    department: s.departmentName,
    attendancePercentage: s.attendancePercentage,
    cgpa: s.cgpa,
  }));
  const totalStudentsMetric = INITIAL_DEPARTMENTS.reduce((sum, d) => sum + d.studentCount, 0);
  const totalFacultyMetric = INITIAL_DEPARTMENTS.reduce((sum, d) => sum + d.facultyCount, 0);
  const totalActiveCourses = INITIAL_DEPARTMENTS.reduce((sum, d) => sum + d.activeCourses, 0);
  const meanSampleAttendance =
    INITIAL_STUDENTS.reduce((sum, s) => sum + s.attendancePercentage, 0) / INITIAL_STUDENTS.length;
  const meanSampleCgpa = INITIAL_STUDENTS.reduce((sum, s) => sum + s.cgpa, 0) / INITIAL_STUDENTS.length;
  const weeklyAttendance = ATTENDANCE_OVERVIEW_PERIODS.Weekly;

  const verifiedFacts = [
    `Institution: ${DEMO_USERS.admin.collegeName} (${INITIAL_DEPARTMENTS.length} Departments)`,
    `Total Enrollment: ${totalStudentsMetric} students · ${totalFacultyMetric} faculty · ${totalActiveCourses} active courses`,
    `Weekly Attendance Rate: ${((weeklyAttendance.present / weeklyAttendance.totalRecords) * 100).toFixed(1)}% present (${weeklyAttendance.present}/${weeklyAttendance.totalRecords} logs)`,
    `Tracked Roster Below 75% Attendance: ${below75All.length} students (${below75All.map((s) => `${s.name} [${s.className}] ${s.attendancePercentage}%`).join(', ')})`,
    `Sample Mean CGPA: ${meanSampleCgpa.toFixed(2)} · Mean Attendance: ${meanSampleAttendance.toFixed(1)}%`,
  ];

  return {
    authorizedScope: `College Administrator scope (${DEMO_USERS.admin.collegeName} only)`,
    verifiedFacts,
    structuredData: {
      institutionMetrics: {
        totalStudents: totalStudentsMetric,
        totalFaculty: totalFacultyMetric,
        totalDepartments: INITIAL_DEPARTMENTS.length,
        activeCourses: totalActiveCourses,
        weeklyAttendanceBreakdown: weeklyAttendance,
      },
      departments: INITIAL_DEPARTMENTS,
      studentsBelow75: below75All,
      trackedStudentRoster: INITIAL_STUDENTS.map((s) => ({
        admissionNumber: s.admissionNumber,
        name: s.name,
        className: s.className,
        attendancePercentage: s.attendancePercentage,
        cgpa: s.cgpa,
        status: s.status,
      })),
      assignments: INITIAL_ASSIGNMENTS,
      announcements: publicAnnouncements,
      upcomingEvents,
    },
  };
}

function buildDeterministicSummary(question: string, context: ReturnType<typeof buildAuthorizedCampusContext>, role: UserRole): string {
  const q = question.toLowerCase();
  const data = context.structuredData as Record<string, any>;

  if (role === 'student' && (q.includes('other student') || q.includes('below 75') || q.includes('everyone'))) {
    return `Access Control Notice: As a student, you are only authorized to view your own academic records. Your verified attendance is ${data.studentProfile.attendancePercentage}% and your current CGPA is ${data.studentProfile.cgpa}.`;
  }

  if (q.includes('attendance') && q.includes('75')) {
    if (role === 'admin') {
      const list = (data.studentsBelow75 || [])
        .map((s: any) => `- ${s.name} (${s.admissionNumber}, ${s.className}): ${s.attendancePercentage}%`)
        .join('\n');
      return `Verified Campus Data (${context.authorizedScope}):\n${list || 'No students are below 75% attendance.'}`;
    }
    if (role === 'faculty') {
      const list = (data.supervisedStudentSummary?.below75Threshold || [])
        .map((s: any) => `- ${s.name} (${s.admissionNumber}, ${s.className}): ${s.attendancePercentage}%`)
        .join('\n');
      return `Verified Campus Data (${context.authorizedScope}):\n${list || 'No students in your assigned classes are below 75%.'}`;
    }
  }

  if (q.includes('attendance')) {
    if (role === 'student') {
      return `Verified Student Attendance: ${data.studentProfile.attendancePercentage}% across Class ${data.studentProfile.className} (Minimum required: 75%).`;
    }
    return `Verified Attendance Summary:\n${context.verifiedFacts.join('\n')}`;
  }

  if (q.includes('announcement')) {
    const items = (data.announcements || [])
      .map((a: any) => `- [${a.category}] ${a.title} (${a.publishedDate}): ${a.summary}`)
      .join('\n');
    return `Verified Announcements:\n${items}`;
  }

  if (q.includes('assignment') || q.includes('due')) {
    const list = (data.pendingAssignments || data.assignments || [])
      .map((a: any) => `- ${a.title} (${a.subjectName}, ${a.className}) · Due ${a.dueDate}`)
      .join('\n');
    return `Verified Assignments:\n${list || 'No pending assignments found.'}`;
  }

  if (q.includes('event')) {
    const list = (data.upcomingEvents || [])
      .map((e: any) => `- ${e.date} at ${e.time} · ${e.title} (${e.venue}, organized by ${e.organizer})`)
      .join('\n');
    return `Verified Upcoming Campus Events:\n${list}`;
  }

  return `Verified Campus Summary (${context.authorizedScope}):\n${context.verifiedFacts.map((f) => `- ${f}`).join('\n')}`;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    const hasGeminiKey = Boolean(
      process.env.GEMINI_API_KEY &&
        process.env.GEMINI_API_KEY.trim() !== '' &&
        process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
    );
    res.json({
      ok: true,
      service: 'CampusPulse AI API',
      geminiConfigured: hasGeminiKey,
      timestamp: new Date().toISOString(),
    });
  });

  app.post('/api/pulse-ai/deterministic', (req, res) => {
    const body = (req.body || {}) as PulseRequestBody;
    const role: UserRole = body.role === 'admin' || body.role === 'faculty' || body.role === 'student' ? body.role : 'student';
    const userId = body.userId || DEMO_USERS[role].uid;
    const collegeId = body.collegeId || DEMO_COLLEGE_ID;
    const message = (body.message || '').trim();

    if (!message) {
      res.status(400).json({ error: 'Question message is required.' });
      return;
    }

    const context = buildAuthorizedCampusContext(role, userId, collegeId);
    const answer = buildDeterministicSummary(message, context, role);

    res.json({
      answer,
      mode: 'deterministic',
      verifiedFacts: context.verifiedFacts,
      authorizedScope: context.authorizedScope,
    });
  });

  app.post('/api/pulse-ai', async (req, res) => {
    const body = (req.body || {}) as PulseRequestBody;
    const role: UserRole = body.role === 'admin' || body.role === 'faculty' || body.role === 'student' ? body.role : 'student';
    const userId = body.userId || DEMO_USERS[role].uid;
    const collegeId = body.collegeId || DEMO_COLLEGE_ID;
    const message = (body.message || '').trim();
    const history = Array.isArray(body.history) ? body.history.slice(-6) : [];

    if (!message) {
      res.status(400).json({ error: 'Prompt message cannot be empty.' });
      return;
    }

    const context = buildAuthorizedCampusContext(role, userId, collegeId);
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey || apiKey.trim() === '' || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to enable live Pulse Intelligence responses.',
        mode: 'unavailable',
        verifiedFacts: context.verifiedFacts,
        authorizedScope: context.authorizedScope,
      });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const systemInstruction = [
        'You are Pulse Intelligence, the AI academic and campus operations assistant for CampusPulse AI.',
        `Active User Role: ${role.toUpperCase()}`,
        `Authorization Scope: ${context.authorizedScope}`,
        'STRICT RULES:',
        '1. Answer ONLY using the verified JSON campus data provided below. Never invent numbers, attendance percentages, marks, student names, assignments, or announcements.',
        '2. Clearly separate your response into two concise sections using plain headings: "Verified Campus Data" (exact facts/numbers from the records) and "Pulse Insights" (helpful synthesis or next steps).',
        '3. If the user asks for records outside their authorization scope (e.g., a student asking for other students\' attendance/CGPA, or a faculty asking about unassigned classes), politely explain that access is restricted by role permissions.',
        '4. If requested information is missing from the verified data, explicitly say so.',
        '5. Keep answers concise, crisp, and practical for a campus SaaS dashboard.',
        '',
        'VERIFIED AUTHORIZED CAMPUS DATA (JSON):',
        JSON.stringify(context.structuredData, null, 2),
      ].join('\n');

      const conversationHistoryText =
        history.length > 0
          ? `Recent Conversation:\n${history.map((h) => `${h.sender === 'user' ? 'User' : 'Assistant'}: ${h.content}`).join('\n')}\n\n`
          : '';

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `${conversationHistoryText}Current User Question: ${message}`,
        config: {
          systemInstruction,
        },
      });

      const answer = (response.text || '').trim();
      if (!answer) {
        res.status(502).json({
          error: 'Gemini returned an empty response. Please try again.',
          verifiedFacts: context.verifiedFacts,
          authorizedScope: context.authorizedScope,
        });
        return;
      }

      res.json({
        answer,
        model: 'gemini-4-hydrogen',
        mode: 'live-ai',
        verifiedFacts: context.verifiedFacts,
        authorizedScope: context.authorizedScope,
      });
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Unexpected error calling Gemini API';
      console.error('Pulse AI error:', err);
      res.status(500).json({
        error: `Pulse Intelligence encountered an upstream error: ${errorMessage}`,
        verifiedFacts: context.verifiedFacts,
        authorizedScope: context.authorizedScope,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CampusPulse AI server listening on http://localhost:${PORT}`);
  });
}

startServer();
