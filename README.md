# PFE Schedule Manager

## About the Project
PFE Schedule Manager is an advanced academic scheduling and management system designed to automate and optimize the planning of end-of-study internships, interviews, and related academic activities. Developed as a self-training project, it leverages intelligent algorithms and modern web technologies to deliver a secure, efficient, and user-friendly experience for administrators, department heads, teachers, and students. The project is open for collaboration to further enhance its capabilities.

## Technologies & Languages Used
- **Frontend:** React.js, TypeScript, Vite
- **UI Frameworks:** Tailwind CSS, shadcn-ui, Material-UI
- **State Management:** Context API, custom hooks
- **Scheduling Algorithm:** AI-powered logic (custom heuristics, constraint satisfaction)
- **Security:** Protected routes, role-based access, session management, full screen exit detection
- **Other Tools:** Excel import/export, Docker (for deployment)

## Main Features
- **Automated Scheduling:** AI-driven algorithm generates optimal schedules for internships, interviews, and presentations, considering constraints and preferences.
- **Conflict Detection & Resolution:** Intelligent logic identifies and resolves scheduling conflicts in real time.
- **Role-Based Access:** Secure authentication and authorization for admins, department heads, teachers, and students.
- **Interactive Calendar:** Visual calendar for managing and viewing schedules, with filtering and export options.
- **Resource Management:** Tracks rooms, supervisors, and equipment assignments.
- **Excel Integration:** Import/export schedules and data via Excel files for easy data management.
- **Real-Time Updates:** Instant notifications and updates on schedule changes and conflicts.
- **Reporting & Analytics:** Insights into scheduling efficiency, resource utilization, and conflict statistics.
- **Interview App Security:** Technical measures such as full screen exit detection, session validation, and prevention of unauthorized actions during interviews.

## Use Cases
- Academic project scheduling (internships, presentations, interviews)
- Resource allocation for departments and supervisors
- Real-time management and conflict resolution
- Secure interview and evaluation sessions

## Project Setup Guide
1. **Clone the repository:**
   ```bash
   git clone https://github.com/chouaib-saad/pfe-management-system.git
   ```
2. **Navigate to the project directory:**
   ```bash
   cd pfe-management-system
   ```
3. **Install dependencies:**
   ```bash
   npm install
   ```
4. **Run the development server:**
   ```bash
   npm run dev
   ```
5. **Build for production:**
   ```bash
   npm run build
   ```
6. **Excel Integration:** Place your Excel files in the `src/assets` folder for import/export features.

## Implementation Highlights
- Modular React components for maintainability and scalability
- Custom hooks for device detection, notifications, and security
- AI-driven scheduling algorithm in `src/utils/schedulingAlgorithm.ts`
- Secure authentication and protected routes
- Responsive design with Tailwind CSS and shadcn-ui
- Full screen exit detection and session management for interview security

## Collaboration
This project is open for collaboration. If you are interested in contributing or enhancing the system, feel free to join as a collaborator via GitHub.

---
**Author:** Chouaib Saad
**Repository:** [pfe-management-system](https://github.com/chouaib-saad/pfe-management-system)
