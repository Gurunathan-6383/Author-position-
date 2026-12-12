export const CATEGORIES = {
  journal_publication: {
    key: 'journal_publication',
    slug: 'journal-publication',
    label: 'Journal Publication',
    navLabel: 'Journal Publication',
    description: 'Explore journal publication opportunities with position-wise availability and transparent details.',
    publicationType: 'research_paper',
    adminApi: '/admin/publications',
    publicApi: '/public/publications/journal_publication',
    publicDetailBase: '/journal-publication',
  },
  book_isbn_publication: {
    key: 'book_isbn_publication',
    slug: 'book-isbn-publication',
    label: 'Book ISBN Publication',
    navLabel: 'Book ISBN Publication',
    description: 'Book ISBN publication opportunities with clear position availability and pricing.',
    publicationType: 'research_paper',
    adminApi: '/admin/publications',
    publicApi: '/public/publications/book_isbn_publication',
    publicDetailBase: '/book-isbn-publication',
  },
  conference_publication: {
    key: 'conference_publication',
    slug: 'conference-publication',
    label: 'Conference Publication',
    navLabel: 'Conference Publication',
    description: 'Conference publication opportunities with transparent position-wise details.',
    publicationType: 'research_paper',
    adminApi: '/admin/publications',
    publicApi: '/public/publications/conference_publication',
    publicDetailBase: '/conference-publication',
  },
  patent: {
    key: 'patent',
    slug: 'patent',
    label: 'Patent',
    navLabel: 'Patent',
    description: 'Patent publication opportunities with available author positions and clear process details.',
    publicationType: 'research_paper',
    adminApi: '/admin/publications',
    publicApi: '/public/publications/patent',
    publicDetailBase: '/patent',
  },
  book_chapter_scopus: {
    key: 'book_chapter_scopus',
    slug: 'book-chapter',
    label: 'Book Chapter (Scopus Index)',
    navLabel: 'Book Chapter (Scopus Index)',
    description: 'Scopus indexed book chapter opportunities with position-wise availability and pricing.',
    publicationType: 'book_chapter',
    adminApi: '/admin/book-chapters',
    publicApi: '/public/book-chapters',
    publicDetailBase: '/book-chapter',
  },
};

export const CATEGORY_ORDER = [
  'journal_publication',
  'book_isbn_publication',
  'conference_publication',
  'patent',
  'book_chapter_scopus',
];

export const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Journal Publication', to: '/journal-publication' },
  { label: 'Book ISBN Publication', to: '/book-isbn-publication' },
  { label: 'Conference Publication', to: '/conference-publication' },
  { label: 'Patent', to: '/patent' },
  { label: 'Book Chapter (Scopus Index)', to: '/book-chapter' },
  { label: 'Contact Us', to: '/contact' },
];

export const PUBLICATION_TYPES = {
  book_chapter: {
    key: 'book_chapter',
    label: 'Book Chapter (Scopus Index)',
    plural: 'Book Chapters',
    publicListPath: '/book-chapter',
    publicApi: '/public/book-chapters',
    adminApi: '/admin/book-chapters',
  },
  research_paper: {
    key: 'research_paper',
    label: 'Publication',
    plural: 'Publications',
    publicListPath: '/journal-publication',
    publicApi: '/public/research-papers',
    adminApi: '/admin/publications',
  },
};

export const STATUS_META = {
  pending: { label: 'Pending', tone: 'badge-gold' },
  approved: { label: 'Approved', tone: 'badge-royal' },
  rejected: { label: 'Rejected', tone: 'badge-rose' },
  booked: { label: 'Booked', tone: 'badge-emerald' },
  available: { label: 'Available', tone: 'badge-emerald' },
  on_hold: { label: 'On hold', tone: 'badge-gold' },
  filled: { label: 'Filled', tone: 'badge-slate' },
  new: { label: 'New', tone: 'badge-gold' },
  read: { label: 'Read', tone: 'badge-royal' },
  replied: { label: 'Replied', tone: 'badge-emerald' },
};

export const DESIGNATIONS = ['Research Scholar', 'Student', 'Professor', 'Other'];
export const POSITION_LABELS = ['1st Author', '2nd Author', '3rd Author', '4th Author', '5th Author', '6th Author'];
