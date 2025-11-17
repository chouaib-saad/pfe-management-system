import React, { useState, useEffect } from "react";
import { MainLayout } from "@/components/MainLayout";
import { PageHeader } from "@/components/PageHeader";
import { TeacherForm } from "@/components/TeacherForm";
import { getTeacherAvailability, updateTeacherAvailability } from "@/utils/localStorage";

export default function TeacherAvailabilityManager() {
  const [availability, setAvailability] = useState({});

  useEffect(() => {
    const availabilityData = {};
    availabilityData['dr-ahmed-ben-ali'] = getTeacherAvailability('dr-ahmed-ben-ali');
    setAvailability(availabilityData);
  }, []);

  const handleSaveAvailability = (teacherId, updatedAvailability) => {
    updateTeacherAvailability(updatedAvailability);
    setAvailability((prev) => ({
      ...prev,
      [teacherId]: updatedAvailability,
    }));
  };

  // Hardcode Dr Ahmed Ben Ali as the only teacher
  const teacher = {
    id: 'dr-ahmed-ben-ali',
    name: 'Dr Ahmed Ben Ali',
    // Add any other required fields for TeacherAvailabilityForm
  };

  return (
    <MainLayout>
      <PageHeader
        title="Manage Availability"
        description="Set your availability."
      />
      <div className="mb-8">
        <h2 className="text-lg font-semibold mb-4">{teacher.name}</h2>
        <TeacherForm
  teacher={teacher}
  onSubmit={(entries) => { /* handle entries */ }}
/>
      </div>
    </MainLayout>
  );
}