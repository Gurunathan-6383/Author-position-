const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const env = require('../config/env');
const POSITION_LABELS = ['1st Author', '2nd Author', '3rd Author', '4th Author', '5th Author', '6th Author'];
const DEFAULT_SETTINGS = [
  ['company_name', 'AuthorPosition Research Services', 'company'],
  ['company_tagline', 'Research publication support with transparent author positions', 'company'],
  ['address', 'S3 PRZ Research services No.109, Vakkil New Street, simmakkal bus stop opposite, second floor, (North Marret Street), Madurai - 625001.', 'contact'],
  ['mobile', '+91 96298 68306, +91 95005 80005, +91 95977 97821', 'contact'],
  ['mobile_primary', '+91 96298 68306', 'contact'],
  ['mobile_secondary', '+91 95005 80005', 'contact'],
  ['mobile_tertiary', '+91 95977 97821', 'contact'],
  ['whatsapp', '919629868306', 'contact'],
  ['email', 'director@s3przreserach.com', 'contact'],
  ['office_hours', 'Mon - Sat: 9:30 AM - 7:00 PM', 'contact'],
  ['google_maps_embed_url', '', 'contact'],
  ['hero_title', 'Book your author position in credible research publications.', 'home'],
  ['hero_subtitle',
    'Book chapters and journal papers with clearly listed author positions, transparent pricing and publisher-verified indexing details. No payment before acceptance.',
    'home'],
  ['about_short',
    'We connect research scholars and faculty with publication opportunities across Scopus, SCIE and EI indexed journals and books. Every listing shows real availability, individual author-position pricing and the publisher’s own acceptance and publication timelines.',
    'home'],
  ['disclaimer',
    'Indexing details, quartiles and publication timelines are indicative and provided by the respective journal or book publisher. They are subject to change and are not a guarantee of acceptance, publication or indexing. Please verify the current status on the publisher’s website before making any payment. Payment is collected only after the manuscript is accepted.',
    'legal'],
  ['payment_note', 'No online payment is collected on this website. Payment is handled directly with the editorial desk after acceptance.', 'legal'],
  ['footer_note', 'Author positions are reserved on a first-come, first-served basis and are confirmed only after editorial approval.', 'legal'],
  ['currency_symbol', '₹', 'general'],
  ['whatsapp_message', 'Hello, I would like to know more about the available author positions.', 'contact'],
];
// Eight IGI GLOBAL BOOK chapters supplied by the editorial desk.
// Links, prices, quartiles and timelines were not supplied, so they stay empty
// or neutral and remain editable from the admin console.
const DEMO_CHAPTERS = [
  {
    title: 'Digital Twins for Environmental Modeling and Climate Risk Assessment',
    book_name: 'IGI GLOBAL BOOK',
    chapter_link: '',
    indexing: 'Not specified',
    quartile: null,
    acceptance_duration: 'To be confirmed',
    publication_duration: 'To be confirmed',
    description: '',
    prices: [0, 0, 0, 0, 0],
    offline_booked: [1, 2],
  },
  {
    title: 'Predictive AI Models for Extreme Weather Forecasting and Climate Risk Analytics',
    book_name: 'IGI GLOBAL BOOK',
    chapter_link: '',
    indexing: 'Not specified',
    quartile: null,
    acceptance_duration: 'To be confirmed',
    publication_duration: 'To be confirmed',
    description: '',
    prices: [0, 0, 0, 0, 0],
    offline_booked: [1],
  },
  {
    title: 'AI for Smart Agriculture, Precision Farming, and Climate Resilient Food Systems',
    book_name: 'IGI GLOBAL BOOK',
    chapter_link: '',
    indexing: 'Not specified',
    quartile: null,
    acceptance_duration: 'To be confirmed',
    publication_duration: 'To be confirmed',
    description: '',
    prices: [0, 0, 0, 0, 0],
    offline_booked: [1, 2],
  },
  {
    title: 'Artificial Intelligence for Water Resource Management and Hydrological Forecasting',
    book_name: 'IGI GLOBAL BOOK',
    chapter_link: '',
    indexing: 'Not specified',
    quartile: null,
    acceptance_duration: 'To be confirmed',
    publication_duration: 'To be confirmed',
    description: '',
    prices: [0, 0, 0, 0, 0],
    offline_booked: [1, 2],
  },
  {
    title: 'AI-Driven Renewable Energy Forecasting, Smart Grids, and Energy Optimization',
    book_name: 'IGI GLOBAL BOOK',
    chapter_link: '',
    indexing: 'Not specified',
    quartile: null,
    acceptance_duration: 'To be confirmed',
    publication_duration: 'To be confirmed',
    description: '',
    prices: [0, 0, 0, 0, 0],
    offline_booked: [1, 4, 5],
  },
  {
    title: 'Intelligent Waste Management and Circular Economy through Artificial Intelligence',
    book_name: 'IGI GLOBAL BOOK',
    chapter_link: '',
    indexing: 'Not specified',
    quartile: null,
    acceptance_duration: 'To be confirmed',
    publication_duration: 'To be confirmed',
    description: '',
    prices: [0, 0, 0, 0, 0],
    offline_booked: [1],
  },
  {
    title: 'AI Applications in Biodiversity Conservation and Ecosystem Intelligence',
    book_name: 'IGI GLOBAL BOOK',
    chapter_link: '',
    indexing: 'Not specified',
    quartile: null,
    acceptance_duration: 'To be confirmed',
    publication_duration: 'To be confirmed',
    description: '',
    prices: [0, 0, 0, 0, 0],
    offline_booked: [1, 4],
  },
  {
    title: 'Intelligent Models for Forest Monitoring, Wildfire Detection, and Land Use Management',
    book_name: 'IGI GLOBAL BOOK',
    chapter_link: '',
    indexing: 'Not specified',
    quartile: null,
    acceptance_duration: 'To be confirmed',
    publication_duration: 'To be confirmed',
    description: '',
    prices: [0, 0, 0, 0, 0],
    offline_booked: [1, 2],
  },
];
const DEMO_PAPERS = [
  {
    title: 'Federated Learning for Privacy-Preserving Healthcare Analytics',
    publication_level: 'SCIE',
    target_journal: 'IEEE Journal of Biomedical and Health Informatics',
    journal_link: 'https://www.embs.org/jbhi/',
    issue_type: 'Regular Issue',
    quartile: 'Q1',
    acceptance_duration: '4–6 weeks',
    publication_duration: '5–7 months',
    description:
      'Original research on secure model aggregation, differential privacy budgets and cross-hospital generalisation for clinical prediction tasks.',
    prices: [85000, 70000, 58000, 48000, 40000, 34000],
    offline_booked: [1],
  },
  {
    title: 'Explainable Artificial Intelligence for Clinical Decision Support Systems',
    publication_level: 'SCI',
    target_journal: 'Artificial Intelligence in Medicine',
    journal_link: 'https://www.sciencedirect.com/journal/artificial-intelligence-in-medicine',
    issue_type: 'Special Issue',
    quartile: 'Q1',
    acceptance_duration: '5–7 weeks',
    publication_duration: '6–8 months',
    description:
      'Special-issue submission on interpretable models, clinician trust and regulatory-aligned validation for AI-assisted diagnosis.',
    prices: [95000, 78000, 65000, 54000, 45000, 38000],
    offline_booked: [2, 3],
  },
  {
    title: 'IoT-Enabled Smart Water Quality Monitoring for Urban Water Bodies',
    publication_level: 'Scopus',
    target_journal: 'Environmental Monitoring and Assessment',
    journal_link: 'https://link.springer.com/journal/10661',
    issue_type: 'Regular Issue',
    quartile: 'Q2',
    acceptance_duration: '3–5 weeks',
    publication_duration: '4–6 months',
    description:
      'Low-cost sensor deployment, calibration routines and spatio-temporal analytics for continuous water-quality surveillance.',
    prices: [55000, 46000, 38000, 31000, 26000, 22000],
    offline_booked: [1, 6],
  },
  {
    title: 'Sustainable Supply Chain Finance Enabled by Blockchain',
    publication_level: 'Scopus',
    target_journal: 'Journal of Cleaner Production',
    journal_link: 'https://www.sciencedirect.com/journal/journal-of-cleaner-production',
    issue_type: 'Special Issue',
    quartile: 'Q1',
    acceptance_duration: '4–6 weeks',
    publication_duration: '5–7 months',
    description:
      'Empirical and modelling work on tokenised trade finance, supplier inclusion and environmental performance in global value chains.',
    prices: [72000, 60000, 50000, 42000, 35000, 30000],
    offline_booked: [2],
  },
  {
    title: 'Deep Learning for Early Detection of Diabetic Retinopathy',
    publication_level: 'SCIE',
    target_journal: 'Computers in Biology and Medicine',
    journal_link: 'https://www.sciencedirect.com/journal/computers-in-biology-and-medicine',
    issue_type: 'Regular Issue',
    quartile: 'Q2',
    acceptance_duration: '3–5 weeks',
    publication_duration: '5–7 months',
    description:
      'Retinal image analysis, lesion-aware architectures and prospective evaluation on multi-centre screening datasets.',
    prices: [68000, 56000, 47000, 39000, 33000, 28000],
    offline_booked: [4],
  },
  {
    title: 'Green Hydrogen Production: Catalyst Design and Scalability',
    publication_level: 'EI',
    target_journal: 'International Journal of Hydrogen Energy',
    journal_link: 'https://www.sciencedirect.com/journal/international-journal-of-hydrogen-energy',
    issue_type: 'Special Issue',
    quartile: 'Q2',
    acceptance_duration: '4–6 weeks',
    publication_duration: '5–8 months',
    description:
      'Electrocatalyst synthesis, durability testing and techno-economic assessment for industrial-scale green hydrogen.',
    prices: [60000, 50000, 42000, 35000, 29000, 24000],
    offline_booked: [1, 5],
  },
  {
    title: 'Zero-Trust Cybersecurity Frameworks for Industrial IoT',
    publication_level: 'Scopus',
    target_journal: 'Computers & Security',
    journal_link: 'https://www.sciencedirect.com/journal/computers-and-security',
    issue_type: 'Regular Issue',
    quartile: 'Q2',
    acceptance_duration: '3–5 weeks',
    publication_duration: '5–7 months',
    description:
      'Identity-centric segmentation, anomaly detection and threat modelling for OT/IT converged manufacturing environments.',
    prices: [58000, 48000, 40000, 33000, 28000, 23000],
    offline_booked: [2],
  },
  {
    title: 'Edge Computing Architectures for Real-Time Video Analytics',
    publication_level: 'SCIE',
    target_journal: 'Journal of Systems Architecture',
    journal_link: 'https://www.sciencedirect.com/journal/journal-of-systems-architecture',
    issue_type: 'Regular Issue',
    quartile: 'Q3',
    acceptance_duration: '3–4 weeks',
    publication_duration: '4–6 months',
    description:
      'Latency-aware scheduling, model partitioning and energy profiling for edge-assisted video inference pipelines.',
    prices: [50000, 42000, 35000, 29000, 24000, 20000],
    offline_booked: [1, 3],
  },
];

function makeEnquiryCode(date = new Date()) {
  const yy = String(date.getFullYear()).slice(-2);
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const suffix = String(crypto.randomInt(1000, 9999));
  return `APB-${yy}${mm}${dd}-${suffix}`;
}

async function seedSettings(conn) {
  for (const [key, value, group] of DEFAULT_SETTINGS) {
    await conn.query(
      'INSERT IGNORE INTO website_settings (setting_key, setting_value, setting_group) VALUES (?, ?, ?)',
      [key, value, group]
    );
  }
}

async function seedAdmin(conn) {
  const [rows] = await conn.query('SELECT id FROM admins LIMIT 1');
  if (rows.length > 0) return;

  const hash = await bcrypt.hash(env.admin.password, env.bcryptRounds);
  await conn.query(
    'INSERT INTO admins (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
    [env.admin.name, env.admin.email, hash, 'super_admin']
  );
  // eslint-disable-next-line no-console
  console.log(`[db] Initial admin created: ${env.admin.email}`);
}

async function insertPositions(conn, table, foreignKey, listingId, prices, offlineBooked = []) {
  for (let i = 0; i < prices.length; i += 1) {
    const number = i + 1;
    await conn.query(
      `INSERT INTO ${table} (${foreignKey}, position_number, position_label, price, status)
       VALUES (?, ?, ?, ?, ?)`,
      [
        listingId,
        number,
        POSITION_LABELS[i],
        prices[i],
        offlineBooked.includes(number) ? 'booked' : 'available',
      ]
    );
  }
}

async function seedDemoContent(conn) {
  const [chapterCount] = await conn.query('SELECT COUNT(*) AS total FROM book_chapters');
  if (Number(chapterCount[0].total) === 0) {
    for (let i = 0; i < DEMO_CHAPTERS.length; i += 1) {
      const c = DEMO_CHAPTERS[i];
      const [result] = await conn.query(
        `INSERT INTO book_chapters
          (title, book_name, chapter_link, indexing, quartile, acceptance_duration,
           publication_duration, payment_terms, description, is_published, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
        [
          c.title, c.book_name, c.chapter_link, c.indexing, c.quartile,
          c.acceptance_duration, c.publication_duration, 'After Acceptance',
          c.description, i,
        ]
      );
      await insertPositions(conn, 'book_chapter_positions', 'book_chapter_id', result.insertId, c.prices, c.offline_booked);
    }
    // eslint-disable-next-line no-console
    console.log('[db] Sample book chapters seeded');
  }

  const [paperCount] = await conn.query('SELECT COUNT(*) AS total FROM research_papers');
  if (Number(paperCount[0].total) === 0) {
    for (let i = 0; i < DEMO_PAPERS.length; i += 1) {
      const p = DEMO_PAPERS[i];
      const [result] = await conn.query(
        `INSERT INTO research_papers
          (title, publication_level, target_journal, journal_link, issue_type, quartile,
           acceptance_duration, publication_duration, payment_terms, description, is_published, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
        [
          p.title, p.publication_level, p.target_journal, p.journal_link, p.issue_type,
          p.quartile, p.acceptance_duration, p.publication_duration, 'After Acceptance',
          p.description, i,
        ]
      );
      await insertPositions(conn, 'research_paper_positions', 'research_paper_id', result.insertId, p.prices, p.offline_booked);
    }
    // eslint-disable-next-line no-console
    console.log('[db] Sample research papers seeded');
  }

  const [enquiryCount] = await conn.query('SELECT COUNT(*) AS total FROM client_enquiries');
  if (Number(enquiryCount[0].total) > 0) return;

  const [chapters] = await conn.query('SELECT id, title, book_name FROM book_chapters ORDER BY id ASC LIMIT 6');
  const [papers] = await conn.query('SELECT id, title, target_journal FROM research_papers ORDER BY id ASC LIMIT 6');
  if (chapters.length < 3 || papers.length < 2) return;

  const sampleEnquiries = [
    {
      type: 'book_chapter',
      listing: chapters[1],
      subtitle: chapters[1].book_name,
      positionNumber: 1,
      name: 'Ananya Raghavan',
      email: 'ananya.raghavan@example.com',
      mobile: '+91 90000 11221',
      whatsapp: '919000011221',
      college: 'Anna University, Chennai',
      department: 'Civil Engineering',
      designation: 'Research Scholar',
      requirements: 'Requesting the chapter template and reference style before preparing the manuscript.',
      status: 'approved',
      daysAgo: 9,
    },
    {
      type: 'book_chapter',
      listing: chapters[3],
      subtitle: chapters[3].book_name,
      positionNumber: 2,
      name: 'Dr. Vikram Deshpande',
      email: 'vikram.deshpande@example.com',
      mobile: '+91 90000 33445',
      whatsapp: '919000033445',
      college: 'Savitribai Phule Pune University',
      department: 'Management Studies',
      designation: 'Professor',
      requirements: 'Please share the chapter outline, word limit and submission deadline.',
      status: 'approved',
      daysAgo: 2,
    },
    {
      type: 'research_paper',
      listing: papers[1],
      subtitle: papers[1].target_journal,
      positionNumber: 3,
      name: 'Karthik Subramanian',
      email: 'karthik.s@example.com',
      mobile: '+91 90000 55667',
      whatsapp: '919000055667',
      college: 'VIT Vellore',
      department: 'Computer Science and Engineering',
      designation: 'Research Scholar',
      requirements: 'My co-author and I would like to join as 3rd and 4th author if available.',
      status: 'booked',
      daysAgo: 16,
    },
  ];

  for (const sample of sampleEnquiries) {
    const positionsTable = sample.type === 'book_chapter' ? 'book_chapter_positions' : 'research_paper_positions';
    const foreignKey = sample.type === 'book_chapter' ? 'book_chapter_id' : 'research_paper_id';
    const [positions] = await conn.query(
      `SELECT * FROM ${positionsTable} WHERE ${foreignKey} = ? AND position_number = ? LIMIT 1`,
      [sample.listing.id, sample.positionNumber]
    );
    if (!positions.length) continue;
    const position = positions[0];
    const lockKey = `${sample.type === 'book_chapter' ? 'bcpos' : 'rppos'}:${position.id}`;
    const createdAt = new Date(Date.now() - sample.daysAgo * 24 * 60 * 60 * 1000);
    const isActive = ['pending', 'approved', 'booked'].includes(sample.status);

    const [insert] = await conn.query(
      `INSERT INTO client_enquiries
        (enquiry_code, publication_type, book_chapter_id, research_paper_id,
         book_chapter_position_id, research_paper_position_id, position_lock_key,
         title_snapshot, subtitle_snapshot, position_label, position_number, price_at_enquiry,
         full_name, email, mobile, whatsapp, college, department, designation,
         additional_requirements, status, is_read, reviewed_at, booked_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        makeEnquiryCode(createdAt),
        sample.type,
        sample.type === 'book_chapter' ? sample.listing.id : null,
        sample.type === 'research_paper' ? sample.listing.id : null,
        sample.type === 'book_chapter' ? position.id : null,
        sample.type === 'research_paper' ? position.id : null,
        isActive ? lockKey : null,
        sample.listing.title,
        sample.subtitle,
        position.position_label,
        position.position_number,
        Number(position.price),
        sample.name,
        sample.email,
        sample.mobile,
        sample.whatsapp,
        sample.college,
        sample.department,
        sample.designation,
        sample.requirements,
        sample.status,
        1,
        sample.status === 'pending' ? null : createdAt,
        sample.status === 'booked' ? createdAt : null,
        createdAt,
        createdAt,
      ]
    );

    if (isActive) {
      const positionStatus = sample.status === 'pending' ? 'pending' : 'booked';
      await conn.query(
        `UPDATE ${positionsTable} SET status = ?, reserved_enquiry_id = ? WHERE id = ?`,
        [positionStatus, insert.insertId, position.id]
      );
    }

    await conn.query(
      `INSERT INTO enquiry_status_history
        (enquiry_id, from_status, to_status, note, changed_by_name, created_at)
       VALUES (?, NULL, ?, ?, ?, ?)`,
      [
        insert.insertId,
        'pending',
        'Enquiry received through the public website (sample record).',
        sample.name,
        createdAt,
      ]
    );

    if (sample.status !== 'pending') {
      const toStatus = sample.status;
      await conn.query(
        `INSERT INTO enquiry_status_history
          (enquiry_id, from_status, to_status, note, changed_by_name, created_at)
         VALUES (?, 'pending', ?, ?, 'Site Administrator', ?)`,
        [
          insert.insertId,
          toStatus,
          toStatus === 'rejected'
            ? 'Position released back to the public catalogue.'
            : 'Confirmed by the editorial desk.',
          new Date(createdAt.getTime() + 86400000),
        ]
      );
    }
  }
  // eslint-disable-next-line no-console
  console.log('[db] Sample enquiries seeded');
}

module.exports = {
  DEFAULT_SETTINGS,
  POSITION_LABELS,
  makeEnquiryCode,
  seedSettings,
  seedAdmin,
  seedDemoContent,
};
