import { Link } from 'react-router-dom';

export default function PageHero({ eyebrow, title, description, breadcrumb, children }) {
  return (
    <section className="relative overflow-hidden border-b border-line bg-[#F6F2EC]">
      <div className="absolute inset-0 hero-grid opacity-70" />
      <div className="absolute -right-16 -top-20 h-72 w-72 rounded-full bg-[#FFF0E5]/70 blur-3xl" />
      <div className="absolute -left-10 bottom-0 h-48 w-48 rounded-full bg-[#FBE8D8]/80 blur-2xl" />
      <div className="absolute right-10 top-10 hidden h-24 w-24 rotate-12 rounded-3xl border border-[#F47721]/15 sm:block" />
      <div className="absolute bottom-10 right-1/4 hidden h-3 w-3 rounded-full bg-[#F47721]/40 sm:block" />
      <div className="container-x relative py-12 sm:py-16">
        {breadcrumb ? (
          <nav className="mb-5 flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-muted" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-[#DF6417]">Home</Link>
            {breadcrumb.map((item) => (
              <span key={item.label} className="flex items-center gap-1.5">
                <span className="text-line">/</span>
                {item.to ? (
                  <Link to={item.to} className="hover:text-[#DF6417]">{item.label}</Link>
                ) : (
                  <span className="text-navy-900">{item.label}</span>
                )}
              </span>
            ))}
          </nav>
        ) : null}

        {eyebrow ? (
          <span className="eyebrow">
            <span className="h-1.5 w-1.5 rounded-full bg-[#F47721]" />
            {eyebrow}
          </span>
        ) : null}

        <h1 className="mt-5 max-w-3xl font-display text-[34px] font-semibold leading-[1.12] tracking-[-0.02em] text-navy-900 text-balance sm:text-[44px]">
          {title}
        </h1>
        {description ? (
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-[#4B4843] sm:text-[16px]">
            {description}
          </p>
        ) : null}
        {children}
      </div>
    </section>
  );
}

