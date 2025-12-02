const express = require('express');
const crypto = require('crypto'); 
const Transaction = require('../models/Transaction');

const router = express.Router();

router.post('/payment-success', (req, res) => {
  const signature = req.headers['x-signature']; // From gateway
  const expectedSig = crypto.createHmac('sha256', process.env.WEBHOOK_SECRET)
    .update(JSON.stringify(req.body)).digest('hex');
  
  if (signature !== expectedSig) return res.status(401).send('Invalid signature');

  const { transactionId, status, amount } = req.body;
  // Update txn status, credit wallet, trigger notification
  Transaction.findByIdAndUpdate(transactionId, { status, amount })
    .then(() => {
      // Emit Socket.io event or send push
      res.status(200).send('OK');
    });
});

module.exports = router;
