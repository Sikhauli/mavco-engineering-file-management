const express = require("express");
const router = express.Router();

// Reserved for future external API/webhooks
router.get('/health', (req, res) => res.json({ status: 'ok' }));

module.exports = router;

