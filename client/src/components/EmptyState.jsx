function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 sm:p-12 text-center space-y-3">
      {Icon && <Icon className="h-8 w-8 text-slate-400 mx-auto" />}
      <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
      {description && (
        <p className="text-sm text-slate-600 max-w-md mx-auto">{description}</p>
      )}
      {action && <div className="pt-2 flex justify-center gap-3">{action}</div>}
    </div>
  );
}

export default EmptyState;
