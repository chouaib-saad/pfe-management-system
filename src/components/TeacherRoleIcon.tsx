
import React from "react";
import { UserCheck, UserRound, UserRoundCheck } from "lucide-react";
import { TeacherPFERole } from "@/types";

interface TeacherRoleIconProps {
  role: TeacherPFERole;
  size?: number;
  className?: string;
}

export const TeacherRoleIcon = ({ role, size = 16, className = "" }: TeacherRoleIconProps) => {
  switch (role) {
    case "supervisor":
      return <UserCheck size={size} className={`text-blue-600 ${className}`} />;
    case "jury_president":
      return <UserRound size={size} className={`text-purple-600 ${className}`} />;
    case "reporter":
      return <UserRoundCheck size={size} className={`text-green-600 ${className}`} />;
    default:
      return null;
  }
};

export const getRoleColor = (role: TeacherPFERole) => {
  switch (role) {
    case "supervisor":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "jury_president":
      return "bg-purple-50 text-purple-700 border-purple-200";
    case "reporter":
      return "bg-green-50 text-green-700 border-green-200";
    default:
      return "";
  }
};

export const getRoleName = (role: TeacherPFERole) => {
  switch (role) {
    case "supervisor":
      return "Supervisor";
    case "jury_president":
      return "Jury President";
    case "reporter":
      return "Reporter";
    default:
      return "";
  }
};
