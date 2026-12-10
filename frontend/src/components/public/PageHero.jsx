import { Link } from 'react-router-dom';

export default function PageHero({ eyebrow, title, description, breadcrumb, children }) {
  return (
    <section className="relative overflow-hidden bg-navy-fade text-white">
      <div className="absolute inset-0 hero-grid opacity-60" />
      <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-royal-400/20 blur-3xl" />
      <div className="absolute -bottom-24 left-1/4 h-64 w-64 rounded-full bg-gold/10 blur-3xl" />
      <div className="container-x relative py-11 sm:py-14">
        {breadcrumb ? (
          <nav className="mb-4 flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-[#B8B8B8]" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-white">Home</Link>
            {breadcrumb.map((item) => (
              <span key={item.label} className="flex items-center gap-1.5">
                <span className="text-[#45404D]">/</span>
                {item.to ? (
                  <Link to={item.to} className="hover:text-white">{item.label}</Link>
                ) : (
                  <span className="text-white">{item.label}</span>
                )}
              </span>
            ))}
          </nav>
        ) : null}

        {eyebrow ? (
          <span className="inline-flex items-center gap-2 rounded-full border border-[#45404D] bg-[#242229] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#D1D1D1]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#FFF21A]" />
            {eyebrow}
          </span>
        ) : null}

        <h1 className="mt-4 max-w-3xl font-display text-[32px] font-semibold leading-[1.12] tracking-[-0.015em] text-white text-balance sm:text-[42px]">
          {title}
        </h1>
        {description ? (
          <p className="mt-3 max-w-2xl text-[14.5px] leading-relaxed text-[#D1D1D1] sm:text-[15.5px]">
            {description}
          </p>
        ) : null}
        {children}
      </div>
    </section>
  );
}
