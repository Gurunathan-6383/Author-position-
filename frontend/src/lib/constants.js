export const PUBLICATION_TYPES = {
  book_chapter: {
    key: 'book_chapter',
    label: 'Book Chapter',
    plural: 'Book Chapters',
    publicListPath: '/book-chapters',
    publicApi: '/public/book-chapters',
    adminApi: '/admin/book-chapters',
    maxPositions: 5,
    subtitleLabel: 'Book Name',
    subtitleField: 'book_name',
    linkField: 'chapter_link',
    linkLabel: 'Book Chapter Link',
    levelField: 'indexing',
    levelLabel: 'Indexing',
    levelOptions: ['Scopus', 'SCI', 'SCIE', 'EI'],
    listHeading: 'Book Chapter Opportunities',
    listSubtitle:
      'Contributed chapters in edited research books. Every listing shows the publisher’s indexing information and per-position pricing with live availability.',
  },
  research_paper: {
    key: 'research_paper',
    label: 'Research Paper',
    plural: 'Research Paper Titles',
    publicListPath: '/research-papers',
    publicApi: '/public/research-papers',
    adminApi: '/admin/research-papers',
    maxPositions: 6,
    subtitleLabel: 'Target Journal',
    subtitleField: 'target_journal',
    linkField: 'journal_link',
    linkLabel: 'Journal Link',
    levelField: 'publication_level',
    levelLabel: 'Publication Level',
    levelOptions: ['SCI', 'SCIE', 'Scopus', 'EI'],
    listHeading: 'Research Paper Opportunities',
    listSubtitle:
      'Journal paper titles with open co-authorship positions. Compare publication level, target journal, issue type and per-position pricing before you enquire.',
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

export const POSITION_LABELS = [
  '1st Author',
  '2nd Author',
  '3rd Author',
  '4th Author',
  '5th Author',
  '6th Author',
];
