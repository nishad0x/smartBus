import SidebarNavigation from "./SidebarNavigation";
import MobileBottomNav from "./MobileBottomNav";
import HimalayanBackdrop from "./HimalayanBackdrop";

export default function MainLayout({ children }) {
  return (
    <div className="relative flex bg-[#f8fafc] dark:bg-[#060b16] min-h-dvh text-slate-900 dark:text-slate-100 font-sans selection:bg-blue-500/20">
      <HimalayanBackdrop />
      <SidebarNavigation />
      <div className="relative z-10 flex-1 flex flex-col min-w-0 w-full pb-16 md:pb-0">
        {children}
      </div>
      <MobileBottomNav />
    </div>
  );
}
