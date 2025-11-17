
import * as XLSX from 'xlsx';
import { Project, ProjectExportData } from '@/types';

export const importExcel = (file: File): Promise<Project[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        const jsonData = XLSX.utils.sheet_to_json(worksheet);
        
        const projects: Project[] = jsonData.map((row: any, index) => {
          return {
            id: row.ID_Project || `imported-${Date.now()}-${index}`,
            studentName: row['Nom étudiant'] || '',
            studentEmail: row['email'] || '',
            title: row['titre pfe'] || '',
            supervisorName: row['encadrant'] || '',
            supervisorId: '', // Will need to be matched with actual teacher
            departmentId: '', // Will need to be set
            juryPresidentName: row['president Jury'] || '',
            juryPresidentId: '',
            rapporteurName: row['rapporteur'] || '',
            rapporteurId: '',
            date: row['date'] || '',
            time: row['heure'] || '',
            room: row['salle'] || ''
          };
        });
        
        resolve(projects);
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = (error) => reject(error);
    reader.readAsArrayBuffer(file);
  });
};

export const exportExcel = (projects: Project[]): void => {
  const exportData: ProjectExportData[] = projects.map(project => ({
    'ID_Project': project.id,
    'Nom étudiant': project.studentName,
    'email': project.studentEmail,
    'titre pfe': project.title,
    'encadrant': project.supervisorName,
    'president Jury': project.juryPresidentName || '',
    'rapporteur': project.rapporteurName || '',
    'date': project.date || '',
    'heure': project.time || '',
    'salle': project.room || ''
  }));
  
  const worksheet = XLSX.utils.json_to_sheet(exportData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Projects');
  
  // Generate file name with current date
  const date = new Date().toISOString().split('T')[0];
  const fileName = `projects_schedule_${date}.xlsx`;
  
  XLSX.writeFile(workbook, fileName);
};
