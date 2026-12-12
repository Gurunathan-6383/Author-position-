const crypto = require('crypto');

const POSITION_LABELS = [
  '1st Author',
  '2nd Author',
  '3rd Author',
  '4th Author',
  '5th Author',
  '6th Author',
];

const POSITION_STATUSES = ['available', 'pending', 'booked'];

const CATEGORY_META = {
  journal_publication: { key: 'journal_publication', label: 'Journal Publication', shortLabel: 'Journal', publicationType: 'research_paper' },
  book_isbn_publication: { key: 'book_isbn_publication', label: 'Book ISBN Publication', shortLabel: 'Book ISBN', publicationType: 'research_paper' },
  conference_publication: { key: 'conference_publication', label: 'Conference Publication', shortLabel: 'Conference', publicationType: 'research_paper' },
  patent: { key: 'patent', label: 'Patent', shortLabel: 'Patent', publicationType: 'research_paper' },
  book_chapter_scopus: { key: 'book_chapter_scopus', label: 'Book Chapter (Scopus Index)', shortLabel: 'Book Chapter', publicationType: 'book_chapter' },
};

const RESEARCH_CATEGORIES = ['journal_publication', 'book_isbn_publication', 'conference_publication', 'patent'];

function positionLabel(number, custom) {
  if (custom && String(custom).trim()) return String(custom).trim();
  return POSITION_LABELS[number - 1] || `Author ${number}`;
}

function generateEnquiryCode(date = new Date()) {
  const yy = String(date.getFullYear()).slice(-2);
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `APB-${yy}${mm}${dd}-${crypto.randomInt(1000, 9999)}`;
}

const CONTENT_TYPES = {
  book_chapter: {
    listingTable: 'book_chapters',
    positionsTable: 'book_chapter_positions',
    foreignKey: 'book_chapter_id',
    lockPrefix: 'bcpos',
    positionColumn: 'book_chapter_position_id',
    maxPositions: 50,
    category: 'book_chapter_scopus',
  },
  research_paper: {
    listingTable: 'research_papers',
    positionsTable: 'research_paper_positions',
    foreignKey: 'research_paper_id',
    lockPrefix: 'rppos',
    positionColumn: 'research_paper_position_id',
    maxPositions: 50,
    category: null,
  },
};

function contentConfig(type) {
  const config = CONTENT_TYPES[type];
  if (!config) {
    throw new Error(`Unknown publication type: ${type}`);
  }
  return config;
}

function parseJsonArray(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function parseJsonObject(value) {
  if (!value) return {};
  if (typeof value === 'object' && !Array.isArray(value)) return value;
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function serializePositions(rows) {
  return rows.map((row) => ({
    id: row.id,
    position_number: row.position_number,
    position_label: row.position_label,
    price: Number(row.price),
    status: row.status,
    reserved_enquiry_id: row.reserved_enquiry_id ?? null,
    is_available: row.status === 'available',
    is_selectable: row.status === 'available',
    is_locked: row.status === 'pending' || row.reserved_enquiry_id != null,
  }));
}

function attachPositions(listings, positionRows) {
  const grouped = new Map();
  for (const row of positionRows) {
    const key = row.parent_id;
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push(row);
  }

  return listings.map((listing) => {
    const positions = serializePositions(grouped.get(listing.id) || []);
    const available = positions.filter((position) => position.is_available);
    const availablePrices = available.map((position) => position.price);
    return {
      ...listing,
      positions,
      available_positions: available,
      total_positions: positions.length,
      available_count: available.length,
      booked_count: positions.filter((p) => p.status === 'booked').length,
      from_price: availablePrices.length ? Math.min(...availablePrices) : null,
    };
  });
}

async function fetchPositionsForListings(conn, config, ids) {
  if (!ids.length) return [];
  const [rows] = await conn.query(
    `SELECT id, ${config.foreignKey} AS parent_id, position_number, position_label, price, status,
            reserved_enquiry_id
     FROM ${config.positionsTable}
     WHERE ${config.foreignKey} IN (?)
     ORDER BY ${config.foreignKey} ASC, position_number ASC`,
    [ids]
  );
  return rows;
}

function publicListingShape(listing) {
  return {
    id: listing.id,
    category: 'book_chapter_scopus',
    publication_type: 'book_chapter',
    title: listing.title,
    publisher_name: listing.publisher_name || listing.book_name || '',
    book_name: listing.book_name,
    chapter_link: listing.chapter_link,
    indexing: listing.indexing,
    quartile: listing.quartile,
    acceptance_duration: listing.acceptance_duration,
    publication_duration: listing.publication_duration,
    indexing_duration: listing.indexing_duration || '',
    payment_terms: listing.payment_terms,
    description: listing.description,
    authors: parseJsonArray(listing.authors_json),
    is_published: Boolean(listing.is_published),
    is_archived: Boolean(listing.is_archived),
    created_at: listing.created_at,
    updated_at: listing.updated_at,
  };
}

function publicPaperShape(paper) {
  const meta = parseJsonObject(paper.meta_json);
  return {
    id: paper.id,
    category: paper.category || 'journal_publication',
    publication_type: 'research_paper',
    title: paper.title,
    publisher_name: paper.publisher_name || meta.publisher_name || '',
    publication_level: paper.publication_level,
    target_journal: paper.target_journal,
    journal_link: paper.journal_link,
    issue_type: paper.issue_type,
    quartile: paper.quartile,
    acceptance_duration: paper.acceptance_duration,
    publication_duration: paper.publication_duration,
    indexing_duration: meta.indexing_duration || '',
    payment_terms: paper.payment_terms,
    description: paper.description,
    meta: meta,
    authors: parseJsonArray(paper.authors_json),
    is_published: Boolean(paper.is_published),
    is_archived: Boolean(paper.is_archived),
    created_at: paper.created_at,
    updated_at: paper.updated_at,
  };
}

module.exports = {
  POSITION_LABELS,
  POSITION_STATUSES,
  CATEGORY_META,
  RESEARCH_CATEGORIES,
  positionLabel,
  generateEnquiryCode,
  CONTENT_TYPES,
  contentConfig,
  parseJsonArray,
  parseJsonObject,
  serializePositions,
  attachPositions,
  fetchPositionsForListings,
  publicListingShape,
  publicPaperShape,
};
