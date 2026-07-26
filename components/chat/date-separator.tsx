interface DateSeparatorProps {
  label: string;
}

export function DateSeparator({ label }: DateSeparatorProps) {
  return (
    <div
      role="separator"
      aria-label={label}
      className="flex items-center gap-3 py-1 text-xs text-muted-foreground"
    >
      <span className="h-px flex-1 bg-border/60" />
      <span>{label}</span>
      <span className="h-px flex-1 bg-border/60" />
    </div>
  );
}
