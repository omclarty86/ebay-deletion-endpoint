const express = require('express');
const crypto = require('crypto');
const app = express();

// IMPORTANT: Change this to a secure random token
// Generate one at: https://www.random.org/strings/
const VERIFICATION_TOKEN = process.env.VERIFICATION_TOKEN || 'CHANGE-ME-TO-SECURE-TOKEN-12345';

// Parse JSON bodies
app.use(express.json());

// Health check endpoint
app.get('/', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'eBay Marketplace Deletion Endpoint Active',
    timestamp: new Date().toISOString()
  });
});

// Verification endpoint - eBay will call this to verify your endpoint
app.get('/marketplace-account-deletion', (req, res) => {
  const challengeCode = req.query.challenge_code;
  
  if (!challengeCode) {
    return res.status(400).json({ error: 'Missing challenge_code' });
  }

  // eBay expects: hash of (challenge_code + verification_token + endpoint_url)
  const endpoint = `${req.protocol}://${req.get('host')}${req.originalUrl.split('?')[0]}`;
  const hashInput = challengeCode + VERIFICATION_TOKEN + endpoint;
  const challengeResponse = crypto
    .createHash('sha256')
    .update(hashInput)
    .digest('hex');

  console.log('Verification Request:', {
    challenge_code: challengeCode,
    endpoint: endpoint,
    timestamp: new Date().toISOString()
  });

  // Return the challenge response
  res.json({
    challengeResponse: challengeResponse
  });
});

// Actual deletion notification endpoint - eBay will POST here when user requests deletion
app.post('/marketplace-account-deletion', (req, res) => {
  const notification = req.body;

  console.log('Deletion Notification Received:', {
    timestamp: new Date().toISOString(),
    notification: notification
  });

  // In production, you would:
  // 1. Verify the notification is from eBay (check signature)
  // 2. Log the deletion request
  // 3. Delete any user data you have stored
  // 4. Send confirmation to your database/logging system

  // For now, just acknowledge receipt
  res.status(200).json({
    status: 'received',
    message: 'Account deletion notification processed'
  });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════════════════════╗
║  eBay Marketplace Deletion Endpoint Server              ║
╚══════════════════════════════════════════════════════════╝

✅ Server running on port ${PORT}

📌 Endpoint URL (use this in eBay Developer Portal):
   https://your-domain.com/marketplace-account-deletion

🔑 Verification Token: ${VERIFICATION_TOKEN}

⚠️  IMPORTANT: 
   1. Deploy this to a public HTTPS server
   2. Change VERIFICATION_TOKEN to something secure
   3. Use the same token in eBay Developer Portal

🧪 Test:
   GET  http://localhost:${PORT}/
   GET  http://localhost:${PORT}/marketplace-account-deletion?challenge_code=test123
  `);
});

module.exports = app;
