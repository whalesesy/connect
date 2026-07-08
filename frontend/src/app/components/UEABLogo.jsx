export function UEABLogo({ size = "md" }) {
  const dims = { sm: 40, md: 56, lg: 80 };
  const d = dims[size];
  return <div
    className="flex items-center justify-center rounded-full border-2 shrink-0"
    style={{ width: d, height: d, background: "#002868", borderColor: "#C9A227" }}
  >
      <div className="flex flex-col items-center leading-none" style={{ gap: 1 }}>
        <span style={{ color: "#C9A227", fontWeight: 800, fontSize: d * 0.22, letterSpacing: 1 }}>UEAB</span>
        <div style={{ width: d * 0.55, height: 1.5, background: "#C9A227", borderRadius: 1 }} />
        <span style={{ color: "#ffffff", fontWeight: 600, fontSize: d * 0.13, letterSpacing: 0.5 }}>BARATON</span>
      </div>
    </div>;
}
