# eBay API Setup - Quick Reference Card

## 🎯 What You Need

1. **HTTPS Endpoint** - URL that receives deletion notifications
2. **Verification Token** - Random 20+ character string

---

## ⚡ FASTEST METHOD (5 minutes)

### Use Webhook.site (Temporary - Testing Only)

1. Go to: https://webhook.site
2. Copy the URL (e.g., `https://webhook.site/abc-123`)
3. In eBay Developer Portal:
   - **Endpoint**: Paste webhook.site URL
   - **Token**: `test-token-12345` (any random string)
4. Done! Get your API key

**⚠️ This expires - use for testing only**

---

## 🏆 RECOMMENDED METHOD (15 minutes)

### Deploy to Render.com (FREE + Permanent HTTPS)

**Step 1:** Create account at https://render.com

**Step 2:** Deploy
```
New + → Web Service
→ Upload the ebay-deletion-endpoint folder
→ Auto-detects Node.js
```

**Step 3:** Add Environment Variable
```
Key: VERIFICATION_TOKEN
Value: [Your secure random token]
```

**Step 4:** Get your URL
```
https://your-app.onrender.com/marketplace-account-deletion
```

**Step 5:** Configure eBay Portal
```
Endpoint: https://your-app.onrender.com/marketplace-account-deletion
Token: [Same as Step 3]
```

---

## 🔐 Generate Verification Token

**Option 1:** Online
```
Visit: https://www.random.org/strings/
```

**Option 2:** Command line
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Option 3:** Simple format
```
YourAppName-$(date +%s)-SecureToken
Example: ResellerApp-1234567890-Token
```

---

## 📝 eBay Developer Portal Steps

1. Login: https://developer.ebay.com
2. Go to: **My Account** → **Application Keys**
3. Find: **"Event Notification Delivery Method"**
4. Select: **"Marketplace Account Deletion"**
5. Enter:
   ```
   Endpoint URL: https://your-domain.com/marketplace-account-deletion
   Verification Token: your-secure-token-12345
   ```
6. Click: **"Send Test Notification"**
7. Should see: ✅ Success
8. Click: **"Edit"** → **"Save"**

---

## 🧪 Test Your Endpoint

### Test 1: Health Check
```bash
curl https://your-domain.com/
```

**Should return:**
```json
{"status":"ok","message":"eBay Marketplace Deletion Endpoint Active"}
```

### Test 2: Verification
```bash
curl "https://your-domain.com/marketplace-account-deletion?challenge_code=test"
```

**Should return:**
```json
{"challengeResponse":"[hash]"}
```

---

## ✅ After Verification

**You now have access to:**
- App ID (Client ID) - Use this in your reseller app
- Dev ID
- Cert ID (Client Secret)

**Update your reseller app:**
1. Click Settings ⚙️
2. Enter App ID in "eBay API Key"
3. Switch to "Live Mode"
4. Start searching with real data! 🎉

---

## 🆘 Troubleshooting

**"Verification failed"**
→ Check token matches exactly in server AND eBay portal

**"Cannot reach endpoint"**
→ Ensure server is deployed and HTTPS URL is correct

**"SSL error"**
→ Must use HTTPS (not HTTP)

**"Timeout"**
→ Server must respond within 3 seconds

---

## 📞 Quick Links

- eBay Developer: https://developer.ebay.com
- Render Deployment: https://render.com
- Webhook Testing: https://webhook.site
- Random Token Generator: https://www.random.org/strings/

---

## 💡 Pro Tips

1. **Token Security**: Use environment variable, never hardcode
2. **Same Token**: Must match in server AND eBay portal exactly
3. **Test First**: Use webhook.site to verify eBay portal works
4. **Then Deploy**: Move to permanent solution (Render)
5. **Save Credentials**: Store App ID safely for your reseller app

---

## 🎯 Success Criteria

- [ ] Endpoint returns 200 OK on health check
- [ ] Verification endpoint returns challenge response
- [ ] eBay portal shows ✅ verified
- [ ] Settings saved successfully
- [ ] App ID/credentials accessible
- [ ] Reseller app can use API key

---

**Total Time:** 15-20 minutes
**Total Cost:** $0 (free tier)

**Questions?** See full SETUP_GUIDE.md
