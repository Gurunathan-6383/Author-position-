import { ArrowRight, BookOpenCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import Logo from '../components/ui/Logo';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-light">
      <header className="border-b border-line bg-white/90">
        <div className="container-x flex h-16 items-center justify-between">
          <Logo />
          <Link to="/" className="btn btn-outline btn-sm">
            Back to home
          </Link>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-5 py-20">
        <div className="max-w-lg text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FFF0E5] text-[#F47721]">
            <BookOpenCheck size={28} />
          </span>
          <p className="mt-6 bg-gradient-to-r from-royal via-royal-700 to-navy bg-clip-text font-display text-6xl font-semibold text-transparent">404</p>
          <h1 className="mt-3 font-display text-2xl font-semibold text-navy-900">This page is not in the catalogue</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            The page you are looking for may have moved. Browse the current book chapter and research paper
            opportunities instead.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to="/book-chapters" className="btn btn-primary">
              Book chapters <ArrowRight size={16} />
            </Link>
            <Link to="/research-papers" className="btn btn-outline">
              Research paper titles
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
