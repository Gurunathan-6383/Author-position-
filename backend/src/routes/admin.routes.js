const express = require('express');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { createContentController } = require('../controllers/contentController');
const enquiryController = require('../controllers/enquiryController');
const contactController = require('../controllers/contactController');
const settingsController = require('../controllers/settingsController');
const dashboardController = require('../controllers/dashboardController');
const {
  enquiryActionSchema,
  positionStatusSchema,
  settingsSchema,
  messageStatusSchema,
} = require('../validators/schemas');

const router = express.Router();

// Every route below requires a valid administrator JWT.
router.use(authenticate);

router.get('/dashboard', dashboardController.getStats);

const bookChapters = createContentController('book_chapter');
router.get('/book-chapters', bookChapters.list);
router.post('/book-chapters', bookChapters.create);
router.get('/book-chapters/:id', bookChapters.getOne);
router.put('/book-chapters/:id', bookChapters.update);
router.delete('/book-chapters/:id', bookChapters.remove);
router.patch(
  '/book-chapters/:id/positions/:positionId/status',
  validate(positionStatusSchema),
  bookChapters.updatePositionStatus
);

const researchPapers = createContentController('research_paper');
router.get('/research-papers', researchPapers.list);
router.post('/research-papers', researchPapers.create);
router.get('/research-papers/:id', researchPapers.getOne);
router.put('/research-papers/:id', researchPapers.update);
router.delete('/research-papers/:id', researchPapers.remove);
router.patch(
  '/research-papers/:id/positions/:positionId/status',
  validate(positionStatusSchema),
  researchPapers.updatePositionStatus
);

router.get('/enquiries', enquiryController.list);
router.get('/enquiries/:id', enquiryController.getOne);
router.patch('/enquiries/:id/status', validate(enquiryActionSchema), enquiryController.updateStatus);
router.delete('/enquiries/:id', enquiryController.remove);

router.get('/messages', contactController.listMessages);
router.get('/messages/:id', contactController.getMessage);
router.patch('/messages/:id', validate(messageStatusSchema), contactController.updateMessageStatus);
router.delete('/messages/:id', contactController.deleteMessage);

router.get('/settings', settingsController.getSettings);
router.put('/settings', validate(settingsSchema), settingsController.updateSettings);

module.exports = router;
