import { classNames } from '../../lib/format';

export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  action,
  light = false,
  className = '',
}) {
  return (
    <div
      className={classNames(
        'flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between',
        align === 'center' && 'sm:flex-col sm:items-center sm:text-center',
        className
      )}
    >
      <div className={align === 'center' ? 'mx-auto max-w-2xl' : 'max-w-2xl'}>
        {eyebrow ? (
          <span className="eyebrow">
            <span className="h-1.5 w-1.5 rounded-full bg-[#F47721]" />
            {eyebrow}
          </span>
        ) : null}
        <h2 className={classNames('section-title mt-3 text-balance')}>{title}</h2>
        {description ? (
          <p className={classNames('section-copy')}>{description}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
