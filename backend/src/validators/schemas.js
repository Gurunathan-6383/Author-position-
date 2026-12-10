const { z } = require('zod');

const optionalText = (max = 5000) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((value) => (value === undefined ? '' : value));

const optionalUrl = z
  .string()
  .trim()
  .max(600)
  .optional()
  .transform((value) => (value === undefined ? '' : value))
  .refine(
    (value) => value === '' || /^https?:\/\/[^\s]+$/i.test(value),
    'Enter a valid URL starting with http:// or https://'
  );

const quartileSchema = z
  .union([z.enum(['Q1', 'Q2', 'Q3', 'Q4']), z.literal(''), z.null()])
  .optional()
  .transform((value) => (value === '' || value === undefined ? null : value));

const durationSchema = z.string().trim().min(1, 'This field is required').max(80);
const moneySchema = z.coerce
  .number({ invalid_type_error: 'Enter a valid amount' })
  .min(0, 'Amount cannot be negative')
  .max(99999999, 'Amount is too large');

const positionSchema = z.object({
  position_number: z.coerce.number().int().min(1).max(6),
  price: moneySchema,
  status: z.enum(['available', 'booked']).optional().default('available'),
});

function uniquePositions(positions, expected) {
  return positions.length === expected && new Set(positions.map((p) => p.position_number)).size === expected;
}

const chapterPositionsSchema = z
  .array(positionSchema)
  .refine((positions) => uniquePositions(positions, 5), 'Exactly 5 unique author positions (1st–5th) are required');

const paperPositionsSchema = z
  .array(positionSchema)
  .refine((positions) => uniquePositions(positions, 6), 'Exactly 6 unique author positions (1st–6th) are required');

const chapterSchema = z.object({
  title: z.string().trim().min(5, 'Chapter title must be at least 5 characters').max(300),
  book_name: z.string().trim().min(3, 'Book name must be at least 3 characters').max(300),
  chapter_link: optionalUrl,
  indexing: z.string().trim().min(1, 'Indexing is required').max(80),
  quartile: quartileSchema,
  acceptance_duration: durationSchema,
  publication_duration: durationSchema,
  payment_terms: z.string().trim().min(1, 'Payment terms are required').max(255),
  description: optionalText(5000),
  is_published: z.coerce.boolean().optional().default(true),
  positions: chapterPositionsSchema,
});

const paperSchema = z.object({
  title: z.string().trim().min(5, 'Paper title must be at least 5 characters').max(300),
  publication_level: z.enum(['SCI', 'SCIE', 'Scopus', 'EI']),
  target_journal: z.string().trim().min(3, 'Target journal is required').max(300),
  journal_link: optionalUrl,
  issue_type: z.enum(['Special Issue', 'Regular Issue']),
  quartile: quartileSchema,
  acceptance_duration: durationSchema,
  publication_duration: durationSchema,
  payment_terms: z.string().trim().min(1, 'Payment terms are required').max(255),
  description: optionalText(5000),
  is_published: z.coerce.boolean().optional().default(true),
  positions: paperPositionsSchema,
});

const phoneRegex = /^[0-9+\-\s()]{7,20}$/;

const enquirySchema = z
  .object({
    publication_type: z.enum(['book_chapter', 'research_paper']),
    listing_id: z.coerce.number().int().positive(),
    position_id: z.coerce.number().int().positive(),
    full_name: z.string().trim().min(3, 'Full name must be at least 3 characters').max(150),
    email: z.string().trim().toLowerCase().email('Enter a valid email address').max(190),
    mobile: z.string().trim().regex(phoneRegex, 'Enter a valid mobile number'),
    whatsapp: z.string().trim().regex(phoneRegex, 'Enter a valid WhatsApp number'),
    college: z.string().trim().min(2, 'College / university name is required').max(220),
    department: z.string().trim().min(2, 'Department is required').max(160),
    designation: z.enum(['Research Scholar', 'Student', 'Professor', 'Other']),
    additional_requirements: optionalText(2000),
    consent: z.coerce.boolean().refine((value) => value === true, 'Please confirm the enquiry terms'),
  })
  .strict();

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(150),
  email: z.string().trim().toLowerCase().email('Enter a valid email address').max(190),
  phone: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value === undefined ? '' : value))
    .refine((value) => value === '' || phoneRegex.test(value), 'Enter a valid phone number'),
  subject: z.string().trim().min(3, 'Please enter a subject').max(200),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(5000),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required').max(200),
});

const passwordChangeSchema = z.object({
  current_password: z.string().min(1, 'Current password is required'),
  new_password: z
    .string()
    .min(8, 'New password must be at least 8 characters')
    .max(200)
    .regex(/[A-Za-z]/, 'New password must include a letter')
    .regex(/[0-9]/, 'New password must include a number'),
});

const enquiryActionSchema = z.object({
  action: z.enum(['approve', 'reject', 'booked']),
  note: z.string().trim().max(1000).optional().default(''),
});

const positionStatusSchema = z.object({
  status: z.enum(['available', 'booked']),
});

const settingsSchema = z.object({
  settings: z.record(z.string().trim().min(1).max(80), z.string().max(8000)),
});

const messageStatusSchema = z.object({
  status: z.enum(['new', 'read', 'replied']),
});

module.exports = {
  chapterSchema,
  paperSchema,
  enquirySchema,
  contactSchema,
  loginSchema,
  passwordChangeSchema,
  enquiryActionSchema,
  positionStatusSchema,
  settingsSchema,
  messageStatusSchema,
};
