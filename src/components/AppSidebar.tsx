import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from "@/lib/utils";
import { useAuth } from '@/contexts/AuthContext';
import { 
  Home, 
  FileSpreadsheet, 
  Users, 
  Calendar, 
  BarChart, 
  Settings, 
  ChevronLeft,
  LogOut,
  User,
  Building,
  GraduationCap
} from 'lucide-react';

export function AppSidebar() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  
  const getPathPrefix = () => {
    if (user?.role === 'admin') return '/admin';
    if (user?.role === 'department_head') return '/department_head';
    if (user?.role === 'teacher') return '/teacher';

    return '';
  };

  let baseNavItems = [
    { path: '/dashboard', icon: <Home size={20} />, label: 'Dashboard' },
    { path: '/departments', icon: <Building size={20} />, label: 'Departments' },
    { path: '/projects', icon: <FileSpreadsheet size={20} />, label: 'PFE Management' },
    { path: '/teachers', icon: <Users size={20} />, label: 'Teachers' },
    { path: '/calendar', icon: <Calendar size={20} />, label: 'Calendar' },
    { path: '/schedule', icon: <Calendar size={20} />, label: 'Schedule' },
    { path: '/statistics', icon: <BarChart size={20} />, label: 'Statistics' },
    { path: '/settings', icon: <Settings size={20} />, label: 'Settings' },
  ];

  if (user?.role === 'teacher') {
    baseNavItems = [
      { path: '/calendar', icon: <Calendar size={20} />, label: 'Calendar' },
      { path: '/availability', icon: <User size={20} />, label: 'Availability' },
    ];
  } else if (user?.role === 'department_head') {
    baseNavItems = [
      { path: '/calendar', icon: <Calendar size={20} />, label: 'Calendar' },
      { path: '/schedule', icon: <Calendar size={20} />, label: 'Schedule' },
      { path: '/teachers', icon: <Users size={20} />, label: 'Teachers' },
      { path: '/projects', icon: <FileSpreadsheet size={20} />, label: 'Projects' },
    ];
  }

  const navItems = baseNavItems.map(item => ({
    ...item,
    path: `${getPathPrefix()}${item.path}`
  }));

  return (
    <aside 
      className={cn(
        "h-screen fixed top-0 left-0 z-40 transition-all duration-300 bg-white/10 backdrop-blur-lg border-r border-white/20 shadow-lg",
        collapsed ? "w-[80px]" : "w-[280px]"
      )}
    >
      <div className="relative h-full flex flex-col">
        {/* Sidebar Header */}
        <div className="flex items-center gap-3 p-6 border-b border-slate-200/10">
          <div className="flex items-center justify-center h-10 w-10 rounded-lg bg-primary text-white font-bold">
            P
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <h1 className="font-bold text-lg">PFE Manager</h1>
              <p className="text-xs text-slate-500">{user?.role}</p>
            </div>
          )}
          <button 
            onClick={() => setCollapsed(!collapsed)}
            className="absolute right-4 top-6 p-1.5 rounded-full bg-slate-100/10 hover:bg-slate-100/20 text-slate-400"
          >
            <ChevronLeft size={16} className={cn("transition-transform", collapsed && "rotate-180")} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-6 overflow-y-auto">
          <ul className="space-y-1 px-3">
            {navItems.map((item) => (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all",
                    location.pathname === item.path 
                      ? "bg-primary/10 text-primary font-medium"
                      : "text-slate-600 hover:bg-slate-100/10",
                    collapsed && "justify-center"
                  )}
                >
                  <span className="flex-shrink-0">{item.icon}</span>
                  {!collapsed && <span>{item.label}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* User Menu */}
        <div className="p-4 border-t border-slate-200/10">
          <div className={cn(
            "flex items-center gap-3 p-3 rounded-lg",
            collapsed ? "justify-center" : ""
          )}>
            <div className="flex-shrink-0 h-10 w-10 rounded-full bg-slate-200/20 flex items-center justify-center">
              <User size={20} className="text-slate-400" />
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{user?.name || "User"}</p>
                <p className="text-xs text-slate-500 truncate">{user?.email || ""}</p>
              </div>
            )}
            <button 
              onClick={logout}
              className="flex-shrink-0 p-1.5 rounded-full hover:bg-slate-100/10 text-slate-400"
              title="Logout"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
