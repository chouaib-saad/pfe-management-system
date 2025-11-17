import { Department, Project, Teacher, User, Room, TeacherAvailability, Class } from "@/types";

// Local Storage Keys
const USERS_KEY = 'pfe_users';
const CURRENT_USER_KEY = 'pfe_current_user';
const DEPARTMENTS_KEY = 'pfe_departments';
const PROJECTS_KEY = 'pfe_projects';
const TEACHERS_KEY = 'pfe_teachers';
const ROOMS_KEY = 'pfe_rooms';
const TEACHER_AVAILABILITY_KEY = 'pfe_teacher_availability';
const CLASSES_KEY = 'pfe_classes';

// Generic functions
function getItem<T>(key: string, defaultValue: T): T {
  const item = localStorage.getItem(key);
  return item ? JSON.parse(item) : defaultValue;
}

function setItem<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

// User functions
export function getUsers(): User[] {
  return getItem<User[]>(USERS_KEY, []);
}

export function setUsers(users: User[]): void {
  setItem(USERS_KEY, users);
}

export function getCurrentUser(): User | null {
  return getItem<User | null>(CURRENT_USER_KEY, null);
}

export function setCurrentUser(user: User | null): void {
  setItem(CURRENT_USER_KEY, user);
}

export function addUser(user: User): void {
  const users = getUsers();
  users.push(user);
  setUsers(users);
}

export function updateUser(updatedUser: User): void {
  const users = getUsers();
  const index = users.findIndex(user => user.id === updatedUser.id);
  if (index !== -1) {
    users[index] = updatedUser;
    setUsers(users);
  }
}

export function deleteUser(userId: string): void {
  const users = getUsers();
  setUsers(users.filter(user => user.id !== userId));
}

export function authenticateUser(email: string, password: string): User | null {
  const users = getUsers();
  return users.find(user => user.email === email) || null;
}

// Department functions
export function getDepartments(): Department[] {
  return getItem<Department[]>(DEPARTMENTS_KEY, []);
}

export function setDepartments(departments: Department[]): void {
  setItem(DEPARTMENTS_KEY, departments);
}

export function addDepartment(department: Department): void {
  const departments = getDepartments();
  departments.push(department);
  setDepartments(departments);
}

export function updateDepartment(updatedDepartment: Department): void {
  const departments = getDepartments();
  const index = departments.findIndex(dept => dept.id === updatedDepartment.id);
  if (index !== -1) {
    departments[index] = updatedDepartment;
    setDepartments(departments);
  }
}

export function deleteDepartment(departmentId: string): void {
  const departments = getDepartments();
  setDepartments(departments.filter(dept => dept.id !== departmentId));
}

export function getDepartmentsByType(type: Department['type']): Department[] {
  const departments = getDepartments();
  return departments.filter(dept => dept.type === type);
}

// Project functions
export function getProjects(): Project[] {
  return getItem<Project[]>(PROJECTS_KEY, []);
}

export function setProjects(projects: Project[]): void {
  setItem(PROJECTS_KEY, projects);
}

export function addProject(project: Project): void {
  const projects = getProjects();
  projects.push(project);
  setProjects(projects);
}

export function updateProject(updatedProject: Project): void {
  const projects = getProjects();
  const index = projects.findIndex(project => project.id === updatedProject.id);
  if (index !== -1) {
    projects[index] = updatedProject;
    setProjects(projects);
  }
}

export function deleteProject(projectId: string): void {
  const projects = getProjects();
  setProjects(projects.filter(project => project.id !== projectId));
}

export function getProjectsByDepartment(departmentId: string): Project[] {
  const projects = getProjects();
  return projects.filter(project => project.departmentId === departmentId);
}

// Teacher functions
export function getTeachers(): Teacher[] {
  return getItem<Teacher[]>(TEACHERS_KEY, []);
}

export function setTeachers(teachers: Teacher[]): void {
  setItem(TEACHERS_KEY, teachers);
}

export function addTeacher(teacher: Teacher): void {
  const teachers = getTeachers();
  teachers.push(teacher);
  setTeachers(teachers);
}

export function updateTeacher(updatedTeacher: Teacher): void {
  const teachers = getTeachers();
  const index = teachers.findIndex(teacher => teacher.id === updatedTeacher.id);
  if (index !== -1) {
    teachers[index] = updatedTeacher;
    setTeachers(teachers);
  }
}

export function deleteTeacher(teacherId: string): void {
  const teachers = getTeachers();
  setTeachers(teachers.filter(teacher => teacher.id !== teacherId));
}

export function getTeachersByDepartment(departmentId: string): Teacher[] {
  const teachers = getTeachers();
  return teachers.filter(teacher => teacher.departmentId === departmentId);
}

// Room functions
export function getRooms(): Room[] {
  return getItem<Room[]>(ROOMS_KEY, []);
}

export function setRooms(rooms: Room[]): void {
  setItem(ROOMS_KEY, rooms);
}

export function addRoom(room: Room): void {
  const rooms = getRooms();
  rooms.push(room);
  setRooms(rooms);
}

export function updateRoom(updatedRoom: Room): void {
  const rooms = getRooms();
  const index = rooms.findIndex(room => room.id === updatedRoom.id);
  if (index !== -1) {
    rooms[index] = updatedRoom;
    setRooms(rooms);
  }
}

export function deleteRoom(roomId: string): void {
  const rooms = getRooms();
  setRooms(rooms.filter(room => room.id !== roomId));
}

// Teacher availability functions
export function getTeacherAvailabilities(): TeacherAvailability[] {
  return getItem<TeacherAvailability[]>(TEACHER_AVAILABILITY_KEY, []);
}

export function setTeacherAvailabilities(availabilities: TeacherAvailability[]): void {
  setItem(TEACHER_AVAILABILITY_KEY, availabilities);
}

export function getTeacherAvailability(teacherId: string): TeacherAvailability | undefined {
  const availabilities = getTeacherAvailabilities();
  return availabilities.find(a => a.teacherId === teacherId);
}

export function updateTeacherAvailability(availability: TeacherAvailability): void {
  const availabilities = getTeacherAvailabilities();
  const index = availabilities.findIndex(a => a.teacherId === availability.teacherId);
  
  if (index !== -1) {
    availabilities[index] = availability;
  } else {
    availabilities.push(availability);
  }
  
  setTeacherAvailabilities(availabilities);
}

// Class functions
export function getClasses(): Class[] {
  return getItem<Class[]>(CLASSES_KEY, []);
}

export function setClasses(classes: Class[]): void {
  setItem(CLASSES_KEY, classes);
}

export function addClass(classItem: Class): void {
  const classes = getClasses();
  classes.push(classItem);
  setClasses(classes);
}

export function updateClass(updatedClass: Class): void {
  const classes = getClasses();
  const index = classes.findIndex(c => c.id === updatedClass.id);
  if (index !== -1) {
    classes[index] = updatedClass;
    setClasses(classes);
  }
}

export function deleteClass(classId: string): void {
  const classes = getClasses();
  setClasses(classes.filter(c => c.id !== classId));
}

export function getClassesByDepartment(departmentId: string): Class[] {
  const classes = getClasses();
  return classes.filter(c => c.departmentId === departmentId);
}

// Initialize with test data
export function initializeTestData(): void {
  // Only initialize if data doesn't exist
  if (getUsers().length === 0) {
    // Set up initial users
    const users: User[] = [
      { id: '1', name: 'Admin User', email: 'admin@example.com', role: 'admin' },
      { id: '2', name: 'Moeiz ROUIS', email: 'moez.rouis@issatso.u-sousse.tn', role: 'department_head', departmentId: '1' },
      { id: '3', name: 'MAZGAR Akram', email: 'mazgarakram@yahoo.fr', role: 'department_head', departmentId: '2' },
      { id: '4', name: 'TRABELSI Ramzi', email: 'trabelsi.ramzi@yahoo.fr', role: 'department_head', departmentId: '3' },
      { id: '5', name: 'FEKI Nabih', email: 'fekinabih@gmail.com', role: 'department_head', departmentId: '4' },
      { id: '6', name: 'Professor Ahmed', email: 'ahmed@example.com', role: 'teacher', departmentId: '1' },
      { id: '7', name: 'Professor Sarah', email: 'sarah@example.com', role: 'teacher', departmentId: '1' },
      { id: '8', name: 'Professor Mohamed', email: 'mohamed@example.com', role: 'teacher', departmentId: '2' },
      { id: '9', name: 'Student User', email: 'student@example.com', role: 'student' },
      // New teachers for department 1
      { id: '10', name: 'Professor Sami', email: 'sami@example.com', role: 'teacher', departmentId: '1' },
      { id: '11', name: 'Professor Lina', email: 'lina@example.com', role: 'teacher', departmentId: '1' },
      { id: '12', name: 'Professor Walid', email: 'walid@example.com', role: 'teacher', departmentId: '1' },
      { id: '13', name: 'Professor Amira', email: 'amira@example.com', role: 'teacher', departmentId: '1' },
      { id: '14', name: 'Professor Nizar', email: 'nizar@example.com', role: 'teacher', departmentId: '1' },
    ];
    setUsers(users);
    
    // Set up departments with correct categorization
    const departments: Department[] = [
      // ING Departments
      { id: '1', name: 'INFORMATIQUE', type: 'ING', directorName: 'Moeiz ROUIS', directorEmail: 'moez.rouis@issatso.u-sousse.tn' },
      
      // MASTER Departments
      { id: '2', name: 'INFORMATIQUE', type: 'MASTER', directorName: 'Professor Jean', directorEmail: 'jean@example.com' },
      { id: '3', name: 'ENERGETIQUE', type: 'MASTER', directorName: 'MAZGAR Akram', directorEmail: 'mazgarakram@yahoo.fr' },
      { id: '4', name: 'GENIE ELECTRONIQUE', type: 'MASTER', directorName: 'TRABELSI Ramzi', directorEmail: 'trabelsi.ramzi@yahoo.fr' },
      { id: '5', name: 'GENIE MECANIQUE', type: 'MASTER', directorName: 'FEKI Nabih', directorEmail: 'fekinabih@gmail.com' },
      { id: '6', name: 'GENIE CIVIL', type: 'MASTER', directorName: 'Director Civil', directorEmail: 'director.civil@example.com' },
      
      // LICENCE Departments
      { id: '7', name: 'INFORMATIQUE', type: 'LICENCE', directorName: 'Director Licence Info', directorEmail: 'licence.info@example.com' },
      { id: '8', name: 'ENERGETIQUE', type: 'LICENCE', directorName: 'Director Licence Energie', directorEmail: 'licence.energy@example.com' },
      { id: '9', name: 'GENIE MECANIQUE', type: 'LICENCE', directorName: 'Director Licence Meca', directorEmail: 'licence.meca@example.com' },
      { id: '10', name: 'GENIE CIVIL', type: 'LICENCE', directorName: 'Director Licence Civil', directorEmail: 'licence.civil@example.com' },
    ];
    setDepartments(departments);
    
    // Set up classes
    const classes: Class[] = [
      // ING Classes
      { id: '1', name: 'A3-DNI-Informatique-Génie Logiciel-Architecture Logicielle', departmentId: '1' },
      { id: '2', name: 'A3-DNI-Informatique-Informatique Industrielle', departmentId: '1' },
      
      // LICENCE Classes
      { id: '3', name: 'A3-Licence en EEA-Automatique et Informatique Industrielles', departmentId: '3' },
      { id: '4', name: 'A3-Licence en EEA-Electronique Industrielle', departmentId: '3' },
      { id: '5', name: 'A3-Licence en Electro-Mécanique-Mécatronique Automobile', departmentId: '3' },
      { id: '6', name: 'A3-Licence en Electro-Mécanique-Mécatronique Industrielle', departmentId: '3' },
      { id: '7', name: 'A3-Licence en Génie Civil-Bâtiments', departmentId: '5' },
      { id: '8', name: 'A3-Licence en Génie Civil-Ponts et chaussées', departmentId: '5' },
      { id: '9', name: 'A3-Licence en Genie Energétique-Froid et Climatisation', departmentId: '2' },
      { id: '10', name: 'A3-Licence en Génie Mécanique-Conception et Production intégrées', departmentId: '4' },
      { id: '11', name: 'A3-Licence en Génie Mécanique-Productique', departmentId: '4' },
      { id: '12', name: 'A3-Licence en Ingénièrie des Systèmes de l\'Informatique-Systèmes Embarqués et internet des objets', departmentId: '1' },
      { id: '13', name: 'A3-Licence en Sciences de l\'Informatique-Génie Logiciel et Systèmes d\'information', departmentId: '1' },
      
      // MASTER Classes
      { id: '14', name: 'A2-Master Professionnel en Maîtrise et Exploitation Rationnelle de l\'Energie-Efficacité Energétique dans les bâtiments', departmentId: '2' },
      { id: '15', name: 'A2-Mastère Professionel en Génie Mécanique-Génie des Procédés de Production Mécanique', departmentId: '4' },
      { id: '16', name: 'A2-Mastère Recherche en Génie Mécanique-Mécanique des Matériaux', departmentId: '4' },
      { id: '17', name: 'A2-Mastère Recherche en Génie Mécanique-Systèmes Mécaniques', departmentId: '4' },
      { id: '18', name: 'A2-Mastère Recherche-Systèmes pèrvasifs intellegents-Systèmes Pervasifs Intelligents', departmentId: '1' },
      { id: '19', name: 'A2-Mastère Recherche-Microsystèmes et Système Electroniques Embarquées-Systèmes Electroniques Embarqués', departmentId: '3' },
      { id: '20', name: 'A2-Mastère Recherche-Microsystèmes et Système Electroniques Embarquées-Microsystèmes Electroniques', departmentId: '3' },
      { id: '21', name: 'A2-Mastère Recherche-Microsystème et Système Electroniques Embarquée-Mobilité Durable et Energies Propres', departmentId: '3' },
      { id: '22', name: 'A2-Mastère Professionel en Génie Mécanique-Productiqueet Automatique Industrielle', departmentId: '4' },
      { id: '23', name: 'A2-Master Professionnel en Maîtrise et Exploitation Rationnelle de l\'Energie-Efficacité Energétique dans l\'Industrie', departmentId: '2' },
    ];
    setClasses(classes);
    
    // Set up teachers
    const teachers: Teacher[] = [
      { id: '1', name: 'Dr. Ahmed Ben Ali', email: 'ahmed@example.com', departmentId: '1', supervisedProjects: 3 },
      { id: '2', name: 'Dr. Sarah Ben Mohamed', email: 'sarah@example.com', departmentId: '1', supervisedProjects: 2 },
      { id: '3', name: 'Dr. Mohamed El Khoury', email: 'mohamed@example.com', departmentId: '2', supervisedProjects: 4 },
      { id: '4', name: 'Dr. Fatima Zahra', email: 'fatima@example.com', departmentId: '3', supervisedProjects: 1 },
      { id: '5', name: 'Dr. Youssef Mansour', email: 'youssef@example.com', departmentId: '4', supervisedProjects: 2 },
      // New teachers for department 1
      { id: '10', name: 'Professor Sami', email: 'sami@example.com', departmentId: '1', supervisedProjects: 1 },
      { id: '11', name: 'Professor Lina', email: 'lina@example.com', departmentId: '1', supervisedProjects: 2 },
      { id: '12', name: 'Professor Walid', email: 'walid@example.com', departmentId: '1', supervisedProjects: 1 },
      { id: '13', name: 'Professor Amira', email: 'amira@example.com', departmentId: '1', supervisedProjects: 1 },
      { id: '14', name: 'Professor Nizar', email: 'nizar@example.com', departmentId: '1', supervisedProjects: 2 },
    ];
    setTeachers(teachers);
    
    // Set up rooms
    const rooms: Room[] = [
      { id: '1', name: 'Room A101', capacity: 30, availability: [] },
      { id: '2', name: 'Room A102', capacity: 30, availability: [] },
      { id: '3', name: 'Room B201', capacity: 20, availability: [] },
      { id: '4', name: 'Room B202', capacity: 20, availability: [] },
      { id: '5', name: 'Conference Room 1', capacity: 50, availability: [] },
    ];
    setRooms(rooms);
    
    // Set up sample projects
    const projects: Project[] = [
      { 
        id: '1', 
        studentName: 'Amina Khalil', 
        studentEmail: 'amina@student.example.com', 
        title: 'Développement d\'une application de gestion de calendrier des PFE', 
        supervisorId: '1',
        supervisorName: 'Dr. Ahmed Ben Ali',
        departmentId: '1'
      },
      { 
        id: '2', 
        studentName: 'Karim Benali', 
        studentEmail: 'karim@student.example.com', 
        title: 'Conception d\'un système de reconnaissance faciale', 
        supervisorId: '2',
        supervisorName: 'Dr. Sarah Ben Mohamed',
        departmentId: '1'
      },
      { 
        id: '3', 
        studentName: 'Leila Triki', 
        studentEmail: 'leila@student.example.com', 
        title: 'Optimisation énergétique dans les bâtiments', 
        supervisorId: '3',
        supervisorName: 'Dr. Mohamed El Khoury',
        departmentId: '2'
      },
      // New projects for department 1
      { id: '4', studentName: 'Sami Jlassi', studentEmail: 'sami.jlassi@student.example.com', title: 'Système de gestion de bibliothèque', supervisorId: '10', supervisorName: 'Professor Sami', departmentId: '1' },
      { id: '5', studentName: 'Lina Ben Romdhane', studentEmail: 'lina.romdhane@student.example.com', title: 'Application mobile de suivi de santé', supervisorId: '11', supervisorName: 'Professor Lina', departmentId: '1' },
      { id: '6', studentName: 'Walid Kacem', studentEmail: 'walid.kacem@student.example.com', title: 'Plateforme e-learning intelligente', supervisorId: '12', supervisorName: 'Professor Walid', departmentId: '1' },
      { id: '7', studentName: 'Amira Gharbi', studentEmail: 'amira.gharbi@student.example.com', title: 'Optimisation de la consommation énergétique', supervisorId: '13', supervisorName: 'Professor Amira', departmentId: '1' },
      { id: '8', studentName: 'Nizar Ben Salah', studentEmail: 'nizar.bensalah@student.example.com', title: 'Système de recommandation pour e-commerce', supervisorId: '14', supervisorName: 'Professor Nizar', departmentId: '1' },
      { id: '10', studentName: 'Student 10', studentEmail: 'student10@example.com', title: 'Projet 10', supervisorId: '1', supervisorName: 'Dr. Ahmed Ben Ali', departmentId: '1' },
      { id: '11', studentName: 'Student 11', studentEmail: 'student11@example.com', title: 'Projet 11', supervisorId: '2', supervisorName: 'Dr. Sarah Ben Mohamed', departmentId: '1' },
      { id: '12', studentName: 'Student 12', studentEmail: 'student12@example.com', title: 'Projet 12', supervisorId: '1', supervisorName: 'Dr. Ahmed Ben Ali', departmentId: '1' },
      { id: '13', studentName: 'Student 13', studentEmail: 'student13@example.com', title: 'Projet 13', supervisorId: '2', supervisorName: 'Dr. Sarah Ben Mohamed', departmentId: '1' },
      { id: '14', studentName: 'Student 14', studentEmail: 'student14@example.com', title: 'Projet 14', supervisorId: '3', supervisorName: 'Dr. Mohamed El Khoury', departmentId: '1' },
      { id: '15', studentName: 'Student 15', studentEmail: 'student15@example.com', title: 'Projet 15', supervisorId: '1', supervisorName: 'Dr. Ahmed Ben Ali', departmentId: '1' },
      { id: '16', studentName: 'Student 16', studentEmail: 'student16@example.com', title: 'Projet 16', supervisorId: '2', supervisorName: 'Dr. Sarah Ben Mohamed', departmentId: '1' },
      { id: '17', studentName: 'Student 17', studentEmail: 'student17@example.com', title: 'Projet 17', supervisorId: '3', supervisorName: 'Dr. Mohamed El Khoury', departmentId: '1' },
      { id: '18', studentName: 'Student 18', studentEmail: 'student18@example.com', title: 'Projet 18', supervisorId: '1', supervisorName: 'Dr. Ahmed Ben Ali', departmentId: '1' },
      { id: '19', studentName: 'Student 19', studentEmail: 'student19@example.com', title: 'Projet 19', supervisorId: '2', supervisorName: 'Dr. Sarah Ben Mohamed', departmentId: '1' },
    ];
    setProjects(projects);
    
    // Initialize teacher availabilities
    const availabilities: TeacherAvailability[] = [
      {
        teacherId: '1',
        availableSlots: [
          { date: '2025-05-15', startTime: '09:00', endTime: '12:00' },
          { date: '2025-05-16', startTime: '14:00', endTime: '17:00' }
        ]
      },
      {
        teacherId: '2',
        availableSlots: [
          { date: '2025-05-15', startTime: '14:00', endTime: '17:00' },
          { date: '2025-05-17', startTime: '09:00', endTime: '12:00' }
        ]
      },
      // New teachers for department 1
      {
        teacherId: '10',
        availableSlots: [
          { date: '2025-05-15', startTime: '08:00', endTime: '10:00' },
          { date: '2025-05-16', startTime: '10:00', endTime: '12:00' },
          { date: '2025-05-17', startTime: '13:00', endTime: '15:00' }
        ]
      },
      {
        teacherId: '11',
        availableSlots: [
          { date: '2025-05-15', startTime: '09:30', endTime: '11:30' },
          { date: '2025-05-16', startTime: '14:00', endTime: '16:00' },
          { date: '2025-05-17', startTime: '15:00', endTime: '17:00' }
        ]
      },
      {
        teacherId: '12',
        availableSlots: [
          { date: '2025-05-15', startTime: '11:00', endTime: '13:00' },
          { date: '2025-05-16', startTime: '09:00', endTime: '11:00' },
          { date: '2025-05-17', startTime: '10:00', endTime: '12:00' }
        ]
      },
      {
        teacherId: '13',
        availableSlots: [
          { date: '2025-05-15', startTime: '13:00', endTime: '15:00' },
          { date: '2025-05-16', startTime: '11:00', endTime: '13:00' },
          { date: '2025-05-17', startTime: '08:00', endTime: '10:00' }
        ]
      },
      {
        teacherId: '14',
        availableSlots: [
          { date: '2025-05-15', startTime: '15:00', endTime: '17:00' },
          { date: '2025-05-16', startTime: '13:00', endTime: '15:00' },
          { date: '2025-05-17', startTime: '09:00', endTime: '11:00' }
        ]
      },
    ];
    setTeacherAvailabilities(availabilities);
  }
}

