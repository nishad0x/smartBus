import SidebarNavigation from "./SidebarNavigation";
import MobileBottomNav from "./MobileBottomNav";

export default function MainLayout({ children }) {
  return (
    <div className="flex bg-[#f8fafc] dark:bg-[#060b16] min-h-dvh text-slate-900 dark:text-slate-100 font-sans selection:bg-blue-500/20">
      <SidebarNavigation />
      <div className="flex-1 flex flex-col min-w-0 w-full relative pb-16 md:pb-0">
        {children}
      </div>
      <MobileBottomNav />
    </div>
  );
}
