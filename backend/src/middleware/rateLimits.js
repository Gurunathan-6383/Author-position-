const rateLimit = require('express-rate-limit');

const standard = {
  standardHeaders: true,
  legacyHeaders: false,
};

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  ...standard,
  message: { message: 'Too many sign-in attempts. Please wait 15 minutes and try again.' },
});

const enquiryLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 40,
  ...standard,
  message: { message: 'Too many enquiries from this network. Please try again later.' },
});

const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  ...standard,
  message: { message: 'Too many messages from this network. Please try again later.' },
});

const publicReadLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 240,
  ...standard,
  message: { message: 'Too many requests. Please slow down.' },
});

module.exports = { loginLimiter, enquiryLimiter, contactLimiter, publicReadLimiter };
