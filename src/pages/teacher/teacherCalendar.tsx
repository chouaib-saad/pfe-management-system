import React, { useState, useEffect } from "react";
import { MainLayout } from "@/components/MainLayout";
import { PageHeader } from "@/components/PageHeader";
import { ProjectCalendar } from "@/components/calendar/ProjectCalendar";
import { getProjects } from "@/utils/localStorage";
import { useAuth } from "@/contexts/AuthContext";

export default function TeacherCalendar() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    if (user) {
      const teacherProjects = getProjects().filter(
        (project) =>
          project.supervisorId === user.id ||
          project.juryPresidentId === user.id ||
          project.rapporteurId === user.id
      );
      setProjects(teacherProjects);
    }
  }, [user]);

  return (
    <MainLayout>
      <PageHeader
        title="Teacher Calendar"
        description="View your scheduled presentations and availability."
      />
      <ProjectCalendar
        projects={projects}
        view="month"
        onViewChange={(view) => console.log("View changed:", view)}
        onDateChange={(date) => console.log("Date changed:", date)}
        onRefresh={() => console.log("Refresh calendar")}
      />
    </MainLayout>
  );
}