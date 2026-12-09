import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";

export default function InstallPWA() {
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === "accepted") {
      console.log("User accepted the install prompt");
    } else {
      console.log("User dismissed the install prompt");
    }
    setInstallPrompt(null);
  };

  if (!installPrompt || isDismissed) return null;

  return (
    <div className="fixed bottom-20 md:bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-80 bg-[#0a1317] text-white p-4 rounded-2xl border border-[#25333f] shadow-[0_1px_4px_rgba(20,22,26,0.3)] flex items-center justify-between z-[999]">
      <div className="flex items-center gap-3">
        <div className="bg-white/10 p-2 rounded-full">
          <Download size={18} className="text-white" />
        </div>
        <div>
          <h4 className="font-bold text-sm m-0">Install smartBus</h4>
          <p className="text-xs text-[#9aa8b6] m-0">Offline schedules & 2G support</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={handleInstallClick}
          className="bg-[#0064e0] active:bg-[#0457cb] text-white px-4 py-1.5 rounded-full text-xs font-bold transition-colors"
        >
          Install
        </button>
        <button onClick={() => setIsDismissed(true)} className="p-1.5 hover:bg-white/10 rounded-full transition-colors text-[#9aa8b6]">
          <X size={15} />
        </button>
      </div>
    </div>
  );
}
