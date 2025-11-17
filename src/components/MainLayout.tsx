
import React from 'react';
import { AppSidebar } from './AppSidebar';
import { useAuth } from '@/contexts/AuthContext';
import { Toaster } from '@/components/ui/toaster';

interface MainLayoutProps {
  children: React.ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  const { user } = useAuth();
  
  return (
    <div className="min-h-screen flex bg-gradient-to-br from-slate-50 to-slate-100">
      <AppSidebar />
      
      <main className="ml-[280px] flex-1 p-6 transition-all">
        <div className="container max-w-7xl mx-auto">
          {children}
        </div>
      </main>
      
      <Toaster />
    </div>
  );
}
