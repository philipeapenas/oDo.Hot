'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="9"></rect><rect x="14" y="3" width="7" height="5"></rect><rect x="14" y="12" width="7" height="9"></rect><rect x="3" y="16" width="7" height="5"></rect></svg> },
  { href: '/standby', label: 'Standby', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg> },
  { href: '/ativas', label: 'Ativas', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg> },
  { href: '/checklists', label: 'Checklists', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg> },
  { href: '/campanhas', label: 'Campanhas', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="11 19 2 12 11 5 11 19"></polygon><polygon points="22 19 13 12 22 5 22 19"></polygon></svg> },
  { href: '/ferramentas', label: 'Ferramentas', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path></svg> },
];

export default function Navbar({ isOpen, onClose }) {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-dark-base/80 backdrop-blur-sm z-40"
          onClick={onClose}
        />
      )}

      {/* Floating Sidebar */}
      <aside className={`
        fixed top-0 md:top-6 left-0 md:left-6 h-full md:h-[calc(100vh-48px)] 
        w-[240px] z-50 transition-transform duration-300 ease-[cubic-bezier(0.25,0.8,0.25,1)]
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="h-full bg-dark-surface/80 md:bg-white/[0.02] backdrop-blur-2xl border-r md:border border-white/10 md:rounded-3xl flex flex-col md:shadow-[0_8px_32px_rgba(0,0,0,0.3)] overflow-hidden">
          
          {/* Logo Area */}
          <div className="p-8 flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center shadow-[0_0_15px_rgba(139,92,246,0.5)]">
              <span className="text-white font-bold text-lg leading-none mt-[-2px]">o</span>
            </div>
            <div>
              <h1 className="text-lg font-bold text-white tracking-tight leading-tight">oDo.Hot</h1>
              <span className="text-[0.65rem] text-primary-light font-semibold uppercase tracking-wider">Central de Modelos</span>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-2 flex flex-col gap-2 overflow-y-auto">
            {NAV_ITEMS.map(item => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={`
                    flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300
                    ${isActive 
                      ? 'bg-primary/10 text-primary-light border border-primary/20 shadow-[0_0_15px_rgba(139,92,246,0.1)]' 
                      : 'text-white/60 hover:text-white hover:bg-white/5 border border-transparent'
                    }
                  `}
                >
                  <span className={`transition-colors duration-300 ${isActive ? 'text-primary' : 'text-white/40'}`}>
                    {item.icon}
                  </span>
                  {item.label}
                </Link>
              );
            })}
          </nav>
          
          {/* Bottom Area / User Info (Optional future use) */}
          <div className="p-6 border-t border-white/5">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-white/10 border border-white/20 flex items-center justify-center">
                <span className="text-xs font-semibold text-white">CEO</span>
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-medium text-white">Dodo Company</span>
                <span className="text-xs text-white/40">Workspace</span>
              </div>
            </div>
          </div>

        </div>
      </aside>
    </>
  );
}
