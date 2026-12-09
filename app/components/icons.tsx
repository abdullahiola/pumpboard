import type { SVGProps } from "react";

// Outline icons from Tabler Icons (https://tabler.io/icons, MIT), inlined so
// the site needs no icon dependency. Each one inherits the text color.

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Icon({ size = 16, children, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

export const IconArrowRight = (p: IconProps) => (
  <Icon {...p}><path d="M5 12l14 0" /><path d="M13 18l6 -6" /><path d="M13 6l6 6" /></Icon>
);

export const IconArrowLeft = (p: IconProps) => (
  <Icon {...p}><path d="M5 12l14 0" /><path d="M5 12l6 6" /><path d="M5 12l6 -6" /></Icon>
);

export const IconArrowUp = (p: IconProps) => (
  <Icon {...p}><path d="M12 5l0 14" /><path d="M18 11l-6 -6" /><path d="M6 11l6 -6" /></Icon>
);

export const IconArrowDown = (p: IconProps) => (
  <Icon {...p}><path d="M12 5l0 14" /><path d="M18 13l-6 6" /><path d="M6 13l6 6" /></Icon>
);

export const IconArrowsSort = (p: IconProps) => (
  <Icon {...p}><path d="M3 9l4 -4l4 4m-4 -4v14" /><path d="M21 15l-4 4l-4 -4m4 4v-14" /></Icon>
);

export const IconChevronLeft = (p: IconProps) => (
  <Icon {...p}><path d="M15 6l-6 6l6 6" /></Icon>
);

export const IconChevronRight = (p: IconProps) => (
  <Icon {...p}><path d="M9 6l6 6l-6 6" /></Icon>
);

export const IconStar = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 17.75l-6.172 3.245l1.179 -6.873l-5 -4.867l6.9 -1l3.086 -6.253l3.086 6.253l6.9 1l-5 4.867l1.179 6.873z" />
  </Icon>
);

export const IconMedal = (p: IconProps) => (
  <Icon {...p}>
    <path d="M12 4v3m-4 -3v6m8 -6v6" />
    <path d="M12 18.5l-3 1.5l.5 -3.5l-2 -2l3 -.5l1.5 -3l1.5 3l3 .5l-2 2l.5 3.5z" />
  </Icon>
);

const MEDAL_COLORS: Record<number, string> = { 1: "#f5c542", 2: "#c0c4cc", 3: "#cd7f4a" };
const MEDAL_NAMES: Record<number, string> = { 1: "1st place", 2: "2nd place", 3: "3rd place" };

/** Gold, silver or bronze medal for ranks 1–3. */
export function RankMedal({ rank, size = 20 }: { rank: number; size?: number }) {
  return (
    <span role="img" aria-label={MEDAL_NAMES[rank]} style={{ display: "inline-flex", color: MEDAL_COLORS[rank] }}>
      <IconMedal size={size} />
    </span>
  );
}
