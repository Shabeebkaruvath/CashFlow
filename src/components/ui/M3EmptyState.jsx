export default function M3EmptyState({
  icon: Icon,
  title,
  description,
  action,
  tone = "primary",
}) {
  const toneClasses = {
    primary: "bg-md-primary-container text-md-on-primary-container",
    income: "bg-md-income-container text-md-on-income-container",
    expense: "bg-md-expense-container text-md-on-expense-container",
  };

  return (
    <div className="flex flex-col items-center justify-center text-center py-10 px-6 rounded-[24px] bg-md-surface-low border border-dashed border-md-outline-variant">
      {Icon && (
        <div
          className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 ${
            toneClasses[tone] || toneClasses.primary
          }`}
        >
          <Icon size={26} />
        </div>
      )}
      <h4 className="text-base font-semibold text-md-on-surface">{title}</h4>
      {description && (
        <p className="text-sm text-md-on-surface-variant mt-1 max-w-sm">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
