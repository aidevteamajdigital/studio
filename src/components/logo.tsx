export function Logo({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Audio Jones Logo"
    >
      <circle cx="16" cy="16" r="12" stroke="hsl(var(--primary))" strokeWidth="2.5" />
      <path
        d="M8 16H11L13 12L16 20L19 14L21 16H24"
        stroke="hsl(var(--primary))"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
