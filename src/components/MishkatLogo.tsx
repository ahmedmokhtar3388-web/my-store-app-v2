export function MishkatLogo({
  size = 32,
  className = '',
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={`shrink-0 ${className}`}
      aria-hidden="true"
      fill="none"
    >
      <rect
        width="64"
        height="64"
        rx="16"
        className="fill-[#0D4A3A] dark:fill-[#1D5C49]"
      />
      <path
        d="M32 10v6M24 22c0-4.4 3.6-8 8-8s8 3.6 8 8M20 22h24l-3 22a6 6 0 0 1-6 5h-6a6 6 0 0 1-6-5l-3-22Z"
        stroke="#D4AF5A"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M32 27.5c3.2 4 4.8 7 4.8 9.6a4.8 4.8 0 0 1-9.6 0c0-2.6 1.6-5.6 4.8-9.6Z"
        fill="#D4AF5A"
      />
      <path
        d="M25 53h14"
        stroke="#D4AF5A"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
