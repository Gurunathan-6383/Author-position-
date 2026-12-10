const express = require('express');
const validate = require('../middleware/validate');
const { enquiryLimiter, contactLimiter, publicReadLimiter } = require('../middleware/rateLimits');
const { enquirySchema, contactSchema } = require('../validators/schemas');
const controller = require('../controllers/publicController');

const router = express.Router();

router.get('/settings', publicReadLimiter, controller.getSettings);
router.get('/summary', publicReadLimiter, controller.getSummary);

router.get('/book-chapters', publicReadLimiter, controller.listBookChapters);
router.get('/book-chapters/:id', publicReadLimiter, controller.getBookChapter);
router.get('/research-papers', publicReadLimiter, controller.listResearchPapers);
router.get('/research-papers/:id', publicReadLimiter, controller.getResearchPaper);

router.get('/enquiries/:code', publicReadLimiter, controller.getEnquiryStatus);
router.post('/enquiries', enquiryLimiter, validate(enquirySchema), controller.createEnquiry);
router.post('/contact', contactLimiter, validate(contactSchema), controller.createContactMessage);

module.exports = router;
