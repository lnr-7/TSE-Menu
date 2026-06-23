import Image from "next/image";

export function TseLogo({ size = 80, showText = true }: { size?: number; showText?: boolean }) {
  if (showText) {
    return (
      <Image
        src="/tse-logo.png"
        alt="The Steam Engine Catering"
        width={size}
        height={Math.round(size * 0.8)}
        className="object-contain"
        priority
      />
    );
  }
  return (
    <Image
      src="/tse-icon.png"
      alt="TSE"
      width={size}
      height={size}
      className="object-contain"
      priority
    />
  );
}
