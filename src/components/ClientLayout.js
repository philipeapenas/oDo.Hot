'use client';
import { useState } from 'react';
import Navbar from '@/components/Navbar';

export default function ClientLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen">
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-dark-surface/80 backdrop-blur-md border-b border-white/10 z-50 px-4 flex items-center justify-between">
        <button 
          className="text-white/70 hover:text-white"
          onClick={() => setSidebarOpen(true)}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
        </button>
        <span className="font-semibold text-white tracking-tight">oDo.Hot</span>
        <div className="w-6" />
      </div>
      
      <Navbar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <main className="flex-1 md:ml-[280px] p-6 md:p-10 pt-24 md:pt-10 min-h-screen transition-all duration-300">
        <div className="max-w-7xl mx-auto animate-in fade-in duration-500">
          {children}
        </div>
      </main>
    </div>
  );
}
