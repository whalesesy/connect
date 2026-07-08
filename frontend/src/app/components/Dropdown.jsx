import { useState, useRef, useEffect } from "react";
import { ChevronDown, Check, X } from "lucide-react";
export function Dropdown({
  placeholder,
  options,
  value,
  onChange,
  disabled = false,
  dark = false
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);
  const selected = options.find(
    (o) => (typeof o === "string" ? o : o.id) === value
  );
  const selectedLabel = selected ? typeof selected === "string" ? selected : selected.label : null;
  return <div ref={ref} className="relative" style={{ zIndex: open ? 50 : "auto" }}>
      <button
    type="button"
    onClick={() => !disabled && setOpen(!open)}
    className="flex items-center gap-2 w-full px-3 py-2 rounded-xl text-xs transition-all"
    style={{
      background: dark ? "rgba(255,255,255,0.15)" : "#ffffff",
      color: dark ? selectedLabel ? "#ffffff" : "rgba(255,255,255,0.7)" : selectedLabel ? "#0a1628" : "#5a6a8a",
      border: dark ? "none" : "1.5px solid rgba(0,40,104,0.15)",
      opacity: disabled ? 0.45 : 1,
      cursor: disabled ? "not-allowed" : "pointer",
      minWidth: 0
    }}
  >
        <span className="flex-1 text-left truncate">{selectedLabel ?? placeholder}</span>
        {value && !disabled ? <X
    size={12}
    onClick={(e) => {
      e.stopPropagation();
      onChange(null);
      setOpen(false);
    }}
    style={{ color: dark ? "rgba(255,255,255,0.6)" : "#5a6a8a", flexShrink: 0 }}
  /> : <ChevronDown
    size={12}
    style={{
      color: dark ? "rgba(255,255,255,0.6)" : "#5a6a8a",
      flexShrink: 0,
      transform: open ? "rotate(180deg)" : "none",
      transition: "transform 0.15s"
    }}
  />}
      </button>

      {open && <div
    className="absolute left-0 mt-1 rounded-2xl overflow-hidden"
    style={{
      background: "#ffffff",
      border: "1px solid rgba(0,40,104,0.12)",
      boxShadow: "0 8px 32px rgba(0,40,104,0.18)",
      minWidth: 220,
      maxHeight: 260,
      overflowY: "auto",
      top: "100%"
    }}
  >
          {options.map((opt) => {
    const id = typeof opt === "string" ? opt : opt.id;
    const label = typeof opt === "string" ? opt : opt.label;
    const active = value === id;
    return <button
      type="button"
      key={id}
      onClick={() => {
        onChange(id);
        setOpen(false);
      }}
      className="flex items-center justify-between w-full px-4 py-3 text-left text-xs"
      style={{
        background: active ? "#f0f4ff" : "transparent",
        color: active ? "#002868" : "#0a1628",
        fontWeight: active ? 700 : 400,
        borderBottom: "1px solid rgba(0,40,104,0.05)"
      }}
    >
                <span>{label}</span>
                {active && <Check size={13} style={{ color: "#C9A227" }} />}
              </button>;
  })}
        </div>}
    </div>;
}
