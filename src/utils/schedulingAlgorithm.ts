import { Project, Teacher, Room, TeacherAvailability, TimeSlot, TeacherPFERole } from "@/types";
import { getTeachers, getTeacherAvailabilities, getRooms, getProjects, updateProject } from "./localStorage";

// --- DefenseScheduler Implementation ---

class Professor {
  name: string;
  availableSessions: [string, number][];
  supervisedProjects: number;
  roleCounts: { supervisor: number; president: number; rapporteur: number };
  assignedRoles: number;
  id: string;

  constructor(id: string, name: string, availableSessions: [string, number][], supervisedProjects: number) {
    this.id = id;
    this.name = name;
    this.availableSessions = availableSessions;
    this.supervisedProjects = supervisedProjects;
    this.roleCounts = { supervisor: 0, president: 0, rapporteur: 0 };
    this.assignedRoles = 0;
  }

  canTakeRole(role?: 'supervisor' | 'president' | 'rapporteur'): boolean {
    if (this.assignedRoles >= this.supervisedProjects * 3) return false;
    if (role && this.roleCounts[role] >= this.supervisedProjects * (role === 'supervisor' ? 1 : 2)) return false;
    return true;
  }

  assignRole(role: 'supervisor' | 'president' | 'rapporteur') {
    this.roleCounts[role]++;
    this.assignedRoles++;
  }
}

class DefenseScheduler {
  private assignments: any[] = [];
  public professors: Professor[];
  public projects: any[];
  // Map of sessionKey (date::sessionNumber) to Set of assigned teacher names
  private globalSessionAssignments: Record<string, Set<string>> = {};

  constructor(professors: Professor[], projects: any[]) {
    this.professors = professors;
    this.projects = projects;
  }

  public schedule(): any[] {
    const allSessions = this.getAllSessions();
    allSessions.sort(this.compareSessions).forEach(([date, sessionNumber]) => {
      this.processSession(date, sessionNumber);
    });
    return this.assignments;
  }

  private getAllSessions(): [string, number][] {
    const sessionSet = new Set<string>();
    this.professors.forEach(prof => {
      prof.availableSessions.forEach(([date, session]) => {
        sessionSet.add(`${date}::${session}`);
      });
    });
    return Array.from(sessionSet).map(s => {
      const [date, session] = s.split('::');
      return [date, Number(session)] as [string, number];
    });
  }

  private compareSessions(a: [string, number], b: [string, number]) {
    if (a[0] < b[0]) return -1;
    if (a[0] > b[0]) return 1;
    return a[1] - b[1];
  }

  private processSession(date: string, sessionNumber: number): void {
    const sessionKey = `${date}::${sessionNumber}`;
    if (!this.globalSessionAssignments[sessionKey]) {
      this.globalSessionAssignments[sessionKey] = new Set();
    }
    const assignedThisSession = this.globalSessionAssignments[sessionKey];
    while (true) {
      // Only consider professors not already assigned in this session
      const availableProfessors = this.professors.filter(prof =>
        prof.availableSessions.some(([d, s]) => d === date && s === sessionNumber) &&
        prof.canTakeRole() &&
        !assignedThisSession.has(prof.name)
      );
      // Find next project where supervisor is available and not assigned in this session
      const projectIndex = this.projects.findIndex(project => {
        const supervisor = this.professors.find(p => p.name === project.supervisor);
        return supervisor &&
          !assignedThisSession.has(supervisor.name) &&
          supervisor.canTakeRole('supervisor') &&
          supervisor.availableSessions.some(([d, s]) => d === date && s === sessionNumber);
      });
      if (projectIndex === -1) break;
      const project = this.projects[projectIndex];
      const supervisor = this.professors.find(p => p.name === project.supervisor)!;
      // Find president
      const president = availableProfessors.find(p =>
        p.name !== supervisor.name &&
        !assignedThisSession.has(p.name) &&
        p.canTakeRole('president')
      );
      // Find rapporteur
      const rapporteur = availableProfessors.find(p =>
        p.name !== supervisor.name &&
        p.name !== president?.name &&
        !assignedThisSession.has(p.name) &&
        p.canTakeRole('rapporteur')
      );
      if (!president || !rapporteur) {
        break; // No more valid assignments for this session
      }
      supervisor.assignRole('supervisor');
      president.assignRole('president');
      rapporteur.assignRole('rapporteur');
      assignedThisSession.add(supervisor.name);
      assignedThisSession.add(president.name);
      assignedThisSession.add(rapporteur.name);
      this.assignments.push({
        date,
        sessionNumber,
        president: president.name,
        rapporteur: rapporteur.name,
        supervisor: supervisor.name,
        project: this.projects.splice(projectIndex, 1)[0]
      });
    }
  }
}

// Main scheduling algorithm using DefenseScheduler
export const generateSchedule = (departmentId: string): boolean => {
  // Prepare professors and projects for the scheduler
  const teachers = getTeachers().filter(t => t.departmentId === departmentId);
  const teacherAvailabilities = getTeacherAvailabilities();
  const projects = getProjects().filter(p => p.departmentId === departmentId && !p.date);

  // Build Professor objects
  const professors: Professor[] = teachers.map(t => {
    const avail = teacherAvailabilities.find(a => a.teacherId === t.id);
    const availableSessions: [string, number][] = avail
      ? avail.availableSlots.map(slot => [slot.date, parseInt(slot.startTime.split(':')[0])])
      : [];
    const supervisedProjects = getProjects().filter(p => p.supervisorId === t.id).length;
    return new Professor(t.id, t.name, availableSessions, supervisedProjects);
  });

  // Build Project objects for the scheduler
  const schedulerProjects = projects.map(p => ({
    id: p.id,
    studentName: p.studentName,
    title: p.title,
    supervisor: teachers.find(t => t.id === p.supervisorId)?.name || '',
    studentEmail: p.studentEmail
  }));

  const scheduler = new DefenseScheduler(professors, schedulerProjects);
  const assignments = scheduler.schedule();

  // Update projects in storage with assignments
  assignments.forEach(assignment => {
    const teacherMap = Object.fromEntries(teachers.map(t => [t.name, t]));
    updateProject({
      ...getProjects().find(p => p.id === assignment.project.id),
      date: assignment.date,
      time: assignment.sessionNumber + ':00',
      supervisorId: teacherMap[assignment.supervisor]?.id,
      supervisorName: assignment.supervisor,
      juryPresidentId: teacherMap[assignment.president]?.id,
      juryPresidentName: assignment.president,
      rapporteurId: teacherMap[assignment.rapporteur]?.id,
      rapporteurName: assignment.rapporteur
    });
  });

  // Return true if all projects scheduled
  return scheduler.projects.length === 0;
};
