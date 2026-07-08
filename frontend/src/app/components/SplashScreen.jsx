import { UEABLogo } from "./UEABLogo";
export function SplashScreen({ onStart }) {
  return <div
    className="flex flex-col items-center justify-between h-full px-8 py-16"
    style={{ background: "linear-gradient(160deg, #002868 60%, #001540 100%)" }}
  >
      <div />
      <div className="flex flex-col items-center gap-6">
        <div className="relative">
          <div
    className="absolute inset-0 rounded-full opacity-20 blur-xl"
    style={{ background: "#C9A227", transform: "scale(1.4)" }}
  />
          <UEABLogo size="lg" />
        </div>
        <div className="text-center mt-2">
          <h1 className="text-white text-3xl" style={{ fontWeight: 800 }}>UniConnect</h1>
          <p className="text-sm mt-2" style={{ color: "#C9A227" }}>
            University of Eastern Africa, Baraton
          </p>
          <p
    className="text-xs mt-3 leading-relaxed"
    style={{ color: "rgba(255,255,255,0.65)", maxWidth: 240 }}
  >
            Connecting Students and Alumni for Growth and Opportunities
          </p>
        </div>
      </div>

      <div className="flex flex-col items-center gap-4 w-full">
        <button
    onClick={onStart}
    className="w-full py-4 rounded-2xl text-sm tracking-wide transition-all active:scale-95"
    style={{ background: "#C9A227", color: "#002868", fontWeight: 700 }}
  >
          Get Started
        </button>
        <p className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>
          © 2025 UEAB UniConnect
        </p>
      </div>
    </div>;
}
