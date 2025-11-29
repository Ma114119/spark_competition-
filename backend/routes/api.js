const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');

// Example API route - customize based on your requirements
// @route   GET /api/test
// @desc    Test protected route
// @access  Private
router.get('/test', protect, (req, res) => {
  res.json({
    success: true,
    message: 'Protected route accessed successfully',
    user: req.user
  });
});

module.exports = router;

