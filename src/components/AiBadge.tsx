export function AiBadge({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-block rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-900 dark:bg-amber-900/40 dark:text-amber-200 ${className}`}>
      Generado por IA – verificar datos
    </span>
  );
}
