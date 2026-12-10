import SidebarNavigation from "./SidebarNavigation";
import MobileBottomNav from "./MobileBottomNav";
import HimalayanBackdrop from "./HimalayanBackdrop";

export default function MainLayout({ children }) {
  return (
    <div className="relative flex bg-white dark:bg-[#0a1317] min-h-dvh text-[#1c1e21] dark:text-[#f1f4f7] font-sans selection:bg-[#0064e0]/15">
      <HimalayanBackdrop />
      <SidebarNavigation />
      <div className="relative z-10 flex-1 flex flex-col min-w-0 w-full pb-[calc(68px+env(safe-area-inset-bottom,0px))] md:pb-0">
        {children}
      </div>
      <MobileBottomNav />
    </div>
  );
}
