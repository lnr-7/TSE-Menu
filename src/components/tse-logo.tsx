export function TseLogo({ size = 80, color = "#F1B53D" }: { size?: number; color?: string }) {
  return (
    <svg
      viewBox="0 0 80 80"
      width={size}
      height={size}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M40 6C40 6 38 2 40 2C42 2 40 6 40 6Z"
        stroke={color}
        strokeWidth="1.5"
      />
      <path
        d="M14 28C14 16 26 8 40 8C54 8 66 16 66 28L68 52C68 64 56 74 40 74C24 74 12 64 12 52Z"
        stroke={color}
        strokeWidth="1.8"
      />
      <path
        d="M12 42C6 42 4 38 4 34C4 30 8 26 12 28"
        stroke={color}
        strokeWidth="1.5"
      />
      <path
        d="M68 42C74 42 76 38 76 34C76 30 72 26 68 28"
        stroke={color}
        strokeWidth="1.5"
      />
      <text
        x="40"
        y="34"
        textAnchor="middle"
        fill={color}
        fontFamily="var(--font-sans), Montserrat, sans-serif"
        fontSize="6"
        fontWeight="400"
        letterSpacing="1"
      >
        THE
      </text>
      <text
        x="40"
        y="46"
        textAnchor="middle"
        fill={color}
        fontFamily="var(--font-sans), Montserrat, sans-serif"
        fontSize="12"
        fontWeight="800"
        letterSpacing="1"
      >
        STEAM
      </text>
      <text
        x="40"
        y="58"
        textAnchor="middle"
        fill={color}
        fontFamily="var(--font-sans), Montserrat, sans-serif"
        fontSize="11"
        fontWeight="800"
        letterSpacing="0.5"
      >
        ENGINE
      </text>
      <text
        x="40"
        y="67"
        textAnchor="middle"
        fill="#EF9700"
        fontFamily="var(--font-sans), Montserrat, sans-serif"
        fontSize="5"
        fontWeight="500"
        letterSpacing="2.5"
      >
        CATERING
      </text>
    </svg>
  );
}
