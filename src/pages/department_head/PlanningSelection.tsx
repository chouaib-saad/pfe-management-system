
import { useParams, useNavigate } from 'react-router-dom';
import { MainLayout } from '@/components/MainLayout';
import { PageHeader } from '@/components/PageHeader';
import { DashboardCard } from '@/components/DashboardCard';
import { Building, GraduationCap } from 'lucide-react';
import { ChatBotToggle } from '@/components/ChatBotToggle';
import { getDepartmentsByType } from '@/utils/localStorage';

export default function PlanningSelection() {
  const { type } = useParams<{ type: string }>();
  const navigate = useNavigate();
  
  // Convert type parameter to department type
  const departmentType = type as 'ING' | 'MASTER' | 'LICENCE';
  
  // Get departments of this type
  const departments = getDepartmentsByType(departmentType);
  
  // Title mapping
  const titleMap = {
    'ING': 'Engineering Planning',
    'MASTER': 'Master Planning',
    'LICENCE': 'Licence Planning'
  };

  return (
    <MainLayout>
      <PageHeader
        title={titleMap[departmentType] || 'Department Planning'}
        description={`Select a department to manage ${departmentType.toLowerCase()} PFE planning`}
      />
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {departments.map(department => (
          <DashboardCard
            key={department.id}
            title={department.name}
            description={`Director: ${department.directorName}`}
            icon={<Building size={20} />}
            onClick={() => navigate(`/department_head/planning/${departmentType}/${department.id}`)}
            className="hover:border-primary/50 transition-colors"
          >
            <div className="text-sm text-slate-500 mb-4">
              {department.directorEmail}
            </div>
            <div className="flex items-center justify-center mt-2">
              <GraduationCap className="mr-2 text-primary" size={18} />
              <span className="font-medium">{departmentType}</span>
            </div>
          </DashboardCard>
        ))}
      </div>
      
      {departments.length === 0 && (
        <div className="bg-muted/50 rounded-lg p-10 text-center">
          <Building size={48} className="mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-xl font-medium mb-2">No departments found</h3>
          <p className="text-muted-foreground">
            There are no {departmentType.toLowerCase()} departments available.
          </p>
        </div>
      )}
      
      <ChatBotToggle />
    </MainLayout>
  );
}
