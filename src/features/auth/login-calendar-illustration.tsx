/**
 * Modern red-and-white calendar/checkmark vector illustration for Login Design v1.1.
 * Adapts cleanly to Light (#FFFFFF / #FCE8E8 / #DC2626) and Dark (#363840 / #2E3036 / #DC2626)
 * themes without pixel graphics, neon glow, or heavy gradients.
 */
export function LoginCalendarIllustration({
  className,
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 260 210"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* Subtle organic blush backdrop shape */}
      <path
        d="M36 168C14 148 26 112 58 104C86 97 104 72 138 62C176 50 222 66 232 104C242 142 214 184 166 192C118 200 62 192 36 168Z"
        className="fill-[#FCE8E8] dark:fill-[#DC2626]/12"
      />
      <circle
        cx="214"
        cy="56"
        r="14"
        className="fill-[#FCE8E8]/80 dark:fill-[#DC2626]/10"
      />

      {/* Subtle spark accents near top-left of calendar */}
      <g stroke="#DC2626" strokeWidth="3.5" strokeLinecap="round">
        <line x1="40" y1="68" x2="48" y2="75" />
        <line x1="56" y1="53" x2="60" y2="62" />
        <line x1="33" y1="86" x2="43" y2="87" />
      </g>

      {/* Soft contact shadow under tilted calendar */}
      <ellipse
        cx="132"
        cy="176"
        rx="64"
        ry="10"
        className="fill-[#18181B]/8 dark:fill-black/30"
      />

      {/* Tilted calendar card */}
      <g transform="rotate(-11 124 114)">
        {/* Card depth edge */}
        <rect
          x="58"
          y="56"
          width="126"
          height="118"
          rx="18"
          className="fill-[#E4E4E7] dark:fill-[#1F2026]"
        />
        {/* Main calendar body */}
        <rect
          x="62"
          y="52"
          width="126"
          height="118"
          rx="18"
          className="fill-white stroke-[#E4E4E7] dark:fill-[#363840] dark:stroke-[#4A4D56]"
          strokeWidth="1.5"
        />

        {/* Red top calendar header */}
        <path
          d="M62 70C62 60.0589 70.0589 52 80 52H170C179.941 52 188 60.0589 188 70V84H62V70Z"
          fill="#DC2626"
        />
        {/* Subtle top highlight strip on red header */}
        <path
          d="M64 70C64 61.1634 71.1634 54 80 54H170C178.837 54 186 61.1634 186 70V73H64V70Z"
          fill="#EF4444"
          fillOpacity="0.35"
        />

        {/* Three top calendar binder rings */}
        <rect
          x="84"
          y="40"
          width="12"
          height="24"
          rx="6"
          fill="#B91C1C"
        />
        <rect
          x="119"
          y="40"
          width="12"
          height="24"
          rx="6"
          fill="#B91C1C"
        />
        <rect
          x="154"
          y="40"
          width="12"
          height="24"
          rx="6"
          fill="#B91C1C"
        />

        {/* Calendar day grid tiles (2x3 clean layout matching reference) */}
        {/* Row 1, Col 1 — neutral */}
        <rect
          x="78"
          y="98"
          width="24"
          height="24"
          rx="6"
          className="fill-[#F1F1F4] dark:fill-[#2B2D33]"
        />
        {/* Row 1, Col 2 — checked */}
        <rect
          x="113"
          y="98"
          width="24"
          height="24"
          rx="6"
          className="fill-[#FCE8E8] dark:fill-[#DC2626]/20"
        />
        <path
          d="M119.5 110.2L123.2 113.8L130.8 106.2"
          stroke="#DC2626"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Row 1, Col 3 — neutral */}
        <rect
          x="148"
          y="98"
          width="24"
          height="24"
          rx="6"
          className="fill-[#F1F1F4] dark:fill-[#2B2D33]"
        />

        {/* Row 2, Col 1 — checked */}
        <rect
          x="78"
          y="132"
          width="24"
          height="24"
          rx="6"
          className="fill-[#FCE8E8] dark:fill-[#DC2626]/20"
        />
        <path
          d="M84.5 144.2L88.2 147.8L95.8 140.2"
          stroke="#DC2626"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Row 2, Col 2 — neutral */}
        <rect
          x="113"
          y="132"
          width="24"
          height="24"
          rx="6"
          className="fill-[#F1F1F4] dark:fill-[#2B2D33]"
        />
        {/* Row 2, Col 3 — neutral */}
        <rect
          x="148"
          y="132"
          width="24"
          height="24"
          rx="6"
          className="fill-[#F1F1F4] dark:fill-[#2B2D33]"
        />
      </g>

      {/* Overlapping red checkmark badge (bottom-right) */}
      <g transform="rotate(-4 196 154)">
        <rect
          x="170"
          y="129"
          width="52"
          height="52"
          rx="13"
          fill="#B91C1C"
        />
        <rect
          x="173"
          y="126"
          width="52"
          height="52"
          rx="13"
          fill="#DC2626"
        />
        <path
          d="M188 152.5L195.5 160L210.5 144"
          stroke="#FFFFFF"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}
