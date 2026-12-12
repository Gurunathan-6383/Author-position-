import { classNames } from '../../lib/format';

export default function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div
      className={classNames(
        'flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-white px-6 py-14 text-center',
        className
      )}
    >
      {Icon ? (
        <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF0E5] text-[#F47721]">
          <Icon size={24} />
        </span>
      ) : null}
      <h3 className="text-base font-semibold text-navy-900">{title}</h3>
      {description ? <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted">{description}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
