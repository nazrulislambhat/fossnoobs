/*
 * Decorative CSS-only 3D scene: two spinning cubes and a ring in the brand colours,
 * one face carrying the penguin mark. It leans toward the pointer through --rx-raw/--ry-raw
 * (set by Interactions.tsx on the nearest [data-tilt] ancestor). Static under reduced motion.
 */
const faces = {
  mark: { background: "var(--brand-coffee) url(/logo-symbol-light.svg) center / 62% no-repeat" },
  orange: { background: "radial-gradient(circle, rgb(32 11 0 / 0.35) 2.5px, transparent 3px) 0 0 / 16px 16px, var(--brand-orange)" },
  peach: { background: "repeating-linear-gradient(135deg, var(--brand-peach) 0 10px, #ffc39e 10px 20px)" },
  lime: { background: "var(--brand-lime)" },
  paper: { background: "linear-gradient(var(--brand-paper), #e3ddd3)" },
  coffee: { background: "repeating-linear-gradient(90deg, #2c1205 0 6px, var(--brand-coffee) 6px 14px)" },
};

function Cube({ size, order, className = "", style }: { size: number; order: (keyof typeof faces)[]; className?: string; style?: React.CSSProperties }) {
  return (
    <div className={`cube ${className}`} style={{ "--s": `${size}px`, ...style } as React.CSSProperties}>
      {order.map((f, i) => (
        <span key={i} style={faces[f]} />
      ))}
    </div>
  );
}

export function Scene3D({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`scene3d pointer-events-none relative h-72 w-72 ${className}`}>
      <div className="scene3d-inner absolute inset-0">
        <div className="ring3d absolute left-6 top-40 h-56 w-56 opacity-70" />
        <div className="floaty absolute left-[5.5rem] top-14" style={{ transformStyle: "preserve-3d" }}>
          <Cube size={120} order={["mark", "orange", "peach", "lime", "paper", "coffee"]} />
        </div>
        <div className="floaty absolute right-2 top-2" style={{ animationDelay: "-3s", transformStyle: "preserve-3d" }}>
          <Cube size={52} order={["orange", "peach", "coffee", "lime", "orange", "paper"]} style={{ animationDuration: "14s", animationDirection: "reverse" }} />
        </div>
        <div className="floaty absolute bottom-4 left-2" style={{ animationDelay: "-5s", transformStyle: "preserve-3d" }}>
          <Cube size={40} order={["lime", "orange", "peach", "paper", "coffee", "orange"]} style={{ animationDuration: "18s" }} />
        </div>
      </div>
    </div>
  );
}
