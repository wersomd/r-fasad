import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

const base = (props: IconProps) => ({
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  ...props,
});

export const Cart = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M3 4h2l2.4 12.2a1 1 0 0 0 1 .8h8.6a1 1 0 0 0 1-.8L21 8H6" />
    <circle cx="9" cy="20" r="1.4" />
    <circle cx="17" cy="20" r="1.4" />
  </svg>
);

export const Search = (p: IconProps) => (
  <svg {...base(p)}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.2-3.2" />
  </svg>
);

export const Menu = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M3 6h18M3 12h18M3 18h18" />
  </svg>
);

export const Close = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

export const ArrowRight = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export const Check = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="m4 12 5 5L20 6" />
  </svg>
);

export const Plus = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const Minus = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M5 12h14" />
  </svg>
);

export const Trash = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13" />
  </svg>
);

export const Phone = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L20 13l2 5v1a2 2 0 0 1-2 2A16 16 0 0 1 4 6a2 2 0 0 1 1-2Z" />
  </svg>
);

export const Truck = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M3 6h11v9H3zM14 9h4l3 3v3h-7z" />
    <circle cx="7" cy="18" r="1.6" />
    <circle cx="17" cy="18" r="1.6" />
  </svg>
);

export const Shield = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M12 3 5 6v5c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6l-7-3Z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);

export const Tag = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M3 3h7l11 11-7 7L3 10V3Z" />
    <circle cx="7.5" cy="7.5" r="1.3" />
  </svg>
);

export const Dashboard = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="3" y="3" width="8" height="8" rx="1" />
    <rect x="13" y="3" width="8" height="5" rx="1" />
    <rect x="13" y="10" width="8" height="11" rx="1" />
    <rect x="3" y="13" width="8" height="8" rx="1" />
  </svg>
);

export const Box = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M21 8 12 3 3 8l9 5 9-5Z" />
    <path d="M3 8v8l9 5 9-5V8M12 13v8" />
  </svg>
);

export const Logout = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
  </svg>
);

export const Pencil = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M4 20h4L19 9l-4-4L4 16v4ZM14 6l4 4" />
  </svg>
);

export const Star = (p: IconProps) => (
  <svg {...base({ ...p })}>
    <path d="m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.3l6.1-.7L12 3Z" />
  </svg>
);

// ---- category icons (facade systems) ----
// Ventilated facade — building elevation with a panel grid
export const CatFacade = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="4" y="3" width="16" height="18" rx="0.5" />
    <path d="M12 3v18M4 9h16M4 15h16" />
  </svg>
);
// Porcelain stoneware (керамогранит) — 2×2 tiles
export const CatTile = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="3" y="3" width="8" height="8" rx="0.5" />
    <rect x="13" y="3" width="8" height="8" rx="0.5" />
    <rect x="3" y="13" width="8" height="8" rx="0.5" />
    <rect x="13" y="13" width="8" height="8" rx="0.5" />
  </svg>
);
// Composite panel (алюкобонд) — sandwich cross-section
export const CatPanel = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="3" y="6" width="18" height="12" rx="0.5" />
    <path d="M3 10h18M3 14h18" />
  </svg>
);
// Fibre-cement boards — horizontal planks
export const CatBoard = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="3" y="4" width="18" height="4.5" rx="0.5" />
    <rect x="3" y="9.7" width="18" height="4.5" rx="0.5" />
    <rect x="3" y="15.4" width="18" height="4.5" rx="0.5" />
  </svg>
);
// Clinker / thermal panels — brick bond
export const CatClinker = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="3" y="5" width="18" height="6" rx="0.5" />
    <rect x="3" y="13" width="18" height="6" rx="0.5" />
    <path d="M12 5v6M7.5 13v6M16.5 13v6" />
  </svg>
);
// HPL panels — stacked layers
export const CatHpl = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M12 3 3 7.5 12 12l9-4.5L12 3Z" />
    <path d="M3 12l9 4.5L21 12M3 16.5 12 21l9-4.5" />
  </svg>
);
// Metal cassettes — folded-edge cassette
export const CatCassette = (p: IconProps) => (
  <svg {...base(p)}>
    <rect x="4" y="4" width="16" height="16" rx="0.5" />
    <path d="M8 4v16M16 4v16" />
  </svg>
);
// Substructure & fasteners — bracket + bolt
export const CatBolt = (p: IconProps) => (
  <svg {...base(p)}>
    <path d="M8.5 4h7l2.5 2.5v3L15.5 12h-7L6 9.5v-3L8.5 4Z" />
    <path d="M12 12v8M9.5 20h5" />
  </svg>
);

const CATEGORY_ICONS: Record<string, (p: IconProps) => React.ReactElement> = {
  facade: CatFacade,
  tile: CatTile,
  panel: CatPanel,
  board: CatBoard,
  clinker: CatClinker,
  hpl: CatHpl,
  cassette: CatCassette,
  bolt: CatBolt,
  shield: Shield,
};

export function CategoryIcon({ name, ...props }: { name: string } & IconProps) {
  const Cmp = CATEGORY_ICONS[name] ?? CatFacade;
  return <Cmp {...props} />;
}

export const CATEGORY_ICON_OPTIONS = Object.keys(CATEGORY_ICONS);
