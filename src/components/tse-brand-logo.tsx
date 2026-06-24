"use client";

interface Props {
  size?: number;
  textColor?: string;
  outlineColor?: string;
  className?: string;
}

export function TseBrandLogo({
  size = 48,
  textColor = "#ffffff",
  outlineColor = "#ef9700",
  className,
}: Props) {
  return (
    <svg
      viewBox="0 0 200 180"
      width={size}
      height={size * 0.9}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Kettle lid knob */}
      <circle cx="100" cy="12" r="8" stroke={outlineColor} strokeWidth="3" fill="none" />

      {/* Kettle body */}
      <path
        d={`
          M 72 20
          C 72 20 68 18 60 22
          C 40 32 18 55 16 85
          C 14 110 24 132 42 148
          C 55 159 72 165 100 165
          C 128 165 145 159 158 148
          C 176 132 186 110 184 85
          C 182 55 160 32 140 22
          C 132 18 128 20 128 20
        `}
        stroke={outlineColor}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />

      {/* Spout (right side) */}
      <path
        d={`
          M 174 78
          C 178 72 186 66 192 62
        `}
        stroke={outlineColor}
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />

      {/* THE */}
      <text
        x="100"
        y="58"
        textAnchor="middle"
        fill={textColor}
        fontFamily="Georgia, 'Times New Roman', serif"
        fontSize="16"
        fontWeight="400"
        letterSpacing="4"
      >
        THE
      </text>

      {/* STEAM */}
      <text
        x="100"
        y="90"
        textAnchor="middle"
        fill={textColor}
        fontFamily="Georgia, 'Times New Roman', serif"
        fontSize="38"
        fontWeight="400"
        letterSpacing="1"
      >
        STEAM
      </text>

      {/* ENGINE */}
      <text
        x="100"
        y="126"
        textAnchor="middle"
        fill={textColor}
        fontFamily="Georgia, 'Times New Roman', serif"
        fontSize="38"
        fontWeight="400"
        letterSpacing="1"
      >
        ENGINE
      </text>

      {/* CATERING */}
      <text
        x="100"
        y="150"
        textAnchor="middle"
        fill={textColor}
        fontFamily="Georgia, 'Times New Roman', serif"
        fontSize="14"
        fontWeight="400"
        letterSpacing="8"
      >
        CATERING
      </text>
    </svg>
  );
}
