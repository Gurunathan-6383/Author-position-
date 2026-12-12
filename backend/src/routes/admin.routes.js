const express = require('express');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { loginLimiter } = require('../middleware/rateLimits');
const {
  chapterSchema,
  categoryPublicationSchema,
  loginSchema,
  passwordChangeSchema,
  enquiryActionSchema,
  positionStatusSchema,
  settingsSchema,
  messageStatusSchema,
} = require('../validators/schemas');
const auth = require('../controllers/authController');
const { createBookChapterController, createCategoryPublicationController } = require('../controllers/contentController');
const enquiries = require('../controllers/enquiryController');
const enquiryExport = require('../controllers/enquiryExportController');
const settings = require('../controllers/settingsController');
const contact = require('../controllers/contactController');
const dashboard = require('../controllers/dashboardController');

const router = express.Router();
const bookChapters = createBookChapterController();
const publications = createCategoryPublicationController();

router.post('/auth/login', loginLimiter, validate(loginSchema), auth.login);
router.use(authenticate);

router.get('/auth/me', auth.me);
router.post('/auth/logout', (req, res) => res.json({ message: 'Logged out' }));
router.post('/auth/change-password', validate(passwordChangeSchema), auth.changePassword);

router.get('/dashboard', dashboard.overview);

// Book chapters (Scopus Index) - dedicated
router.get('/book-chapters', bookChapters.list);
router.post('/book-chapters', validate(chapterSchema), bookChapters.create);
router.get('/book-chapters/:id', bookChapters.getOne);
router.put('/book-chapters/:id', validate(chapterSchema), bookChapters.update);
router.delete('/book-chapters/:id', bookChapters.remove);
router.patch('/book-chapters/:id/positions/:positionId', validate(positionStatusSchema), bookChapters.updatePositionStatus);

// Generic category publications (journal_publication, book_isbn_publication, conference_publication, patent)
router.get('/publications', publications.list);
router.post('/publications', validate(categoryPublicationSchema), publications.create);
router.get('/publications/:id', publications.getOne);
router.put('/publications/:id', validate(categoryPublicationSchema), publications.update);
router.delete('/publications/:id', publications.remove);
router.patch('/publications/:id/positions/:positionId', validate(positionStatusSchema), publications.updatePositionStatus);

// Backward-compat research-paper endpoints (map to generic publications)
router.get('/research-papers', publications.list);
router.post('/research-papers', validate(categoryPublicationSchema), publications.create);
router.get('/research-papers/:id', publications.getOne);
router.put('/research-papers/:id', validate(categoryPublicationSchema), publications.update);
router.delete('/research-papers/:id', publications.remove);
router.patch('/research-papers/:id/positions/:positionId', validate(positionStatusSchema), publications.updatePositionStatus);

router.get('/enquiries/unread-count', enquiries.unreadCount);
router.get('/enquiries/export', enquiryExport.exportEnquiries);
router.get('/enquiries', enquiries.list);
router.get('/enquiries/:id', enquiries.getOne);
router.patch('/enquiries/:id/status', validate(enquiryActionSchema), enquiries.updateStatus);
router.delete('/enquiries/:id', enquiries.remove);

router.get('/settings', settings.getSettings);
router.put('/settings', validate(settingsSchema), settings.updateSettings);

router.get('/messages', contact.listMessages);
router.patch('/messages/:id', validate(messageStatusSchema), contact.updateMessageStatus);
router.delete('/messages/:id', contact.deleteMessage);

module.exports = router;
