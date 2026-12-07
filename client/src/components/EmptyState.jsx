function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="rounded-2xl border border-dashed border-line-strong bg-surface p-10 sm:p-12 text-center space-y-3">
      {Icon && (
        <div className="h-11 w-11 rounded-xl bg-surface-muted border border-line flex items-center justify-center mx-auto">
          <Icon className="h-5 w-5 text-ink-secondary" />
        </div>
      )}
      <h2 className="font-display text-lg font-bold text-ink tracking-tight">
        {title}
      </h2>
      {description && (
        <p className="text-sm text-ink-secondary max-w-md mx-auto leading-relaxed">
          {description}
        </p>
      )}
      {action && (
        <div className="pt-2 flex flex-wrap justify-center gap-3">{action}</div>
      )}
    </div>
  );
}

export default EmptyState;
