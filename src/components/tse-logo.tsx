export function TseLogo({ size = 80, showText = true }: { size?: number; showText?: boolean }) {
  const h = showText ? size : size * 0.85;
  return (
    <svg
      viewBox="0 0 200 220"
      width={size}
      height={h}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="text-brand"
    >
      <circle cx="100" cy="14" r="7" stroke="currentColor" strokeWidth="1.8" />
      <line x1="100" y1="21" x2="100" y2="30" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M100 30 C74 30 46 48 32 78 C18 108 14 140 22 166 C30 192 54 210 84 218 C94 221 106 221 116 218 C146 210 170 192 178 166 C186 140 182 108 168 78 C154 48 126 30 100 30Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      {showText && (
        <>
          <text
            x="100" y="100"
            textAnchor="middle"
            fill="currentColor"
            fontFamily="var(--font-sans), Montserrat, sans-serif"
            fontSize="14"
            fontWeight="400"
            letterSpacing="2"
          >
            THE
          </text>
          <text
            x="100" y="130"
            textAnchor="middle"
            fill="currentColor"
            fontFamily="Georgia, 'Times New Roman', serif"
            fontSize="32"
            fontWeight="700"
            letterSpacing="2"
          >
            STEAM
          </text>
          <text
            x="100" y="162"
            textAnchor="middle"
            fill="currentColor"
            fontFamily="Georgia, 'Times New Roman', serif"
            fontSize="30"
            fontWeight="700"
            letterSpacing="1"
          >
            ENGINE
          </text>
          <text
            x="100" y="185"
            textAnchor="middle"
            fill="currentColor"
            fontFamily="var(--font-sans), Montserrat, sans-serif"
            fontSize="12"
            fontWeight="500"
            letterSpacing="6"
          >
            CATERING
          </text>
        </>
      )}
    </svg>
  );
}
