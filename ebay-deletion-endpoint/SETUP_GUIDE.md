# eBay Marketplace Deletion Endpoint - Setup Guide

## 🎯 What This Is

eBay requires **all applications** to have an HTTPS endpoint that receives notifications when users request their account/data to be deleted. This is for GDPR/privacy compliance.

**Even if your app doesn't store user data, you MUST have this endpoint to get an API key.**

---

## ⚡ Quick Start (3 Options)

### **Option 1: Use Webhook.site (5 minutes - For Testing Only)**

**Fastest way to get your API key:**

1. Go to https://webhook.site
2. Copy the unique URL (e.g., `https://webhook.site/abc-123-xyz`)
3. In eBay Developer Portal:
   - **Endpoint URL**: Paste the webhook.site URL
   - **Verification Token**: Any random string (e.g., `test-token-12345`)
4. Click "Send Test Notification"
5. Done! You can now get your API key

**⚠️ Warning**: This URL expires. Use for development only.

---

### **Option 2: Deploy to Render.com (15 minutes - FREE & HTTPS)**

**Best free option with permanent HTTPS:**

#### Step 1: Create Account
1. Go to https://render.com
2. Sign up (free account)

#### Step 2: Deploy
1. In Render dashboard, click **"New +"** → **"Web Service"**
2. Connect your GitHub account (or use "Deploy from Git URL")
3. **If using files I provided:**
   - Upload the `ebay-deletion-endpoint` folder to GitHub
   - Connect the repository
4. **Configuration:**
   ```
   Name: ebay-deletion-endpoint
   Environment: Node
   Build Command: npm install
   Start Command: npm start
   ```
5. **Environment Variables** (important!):
   ```
   VERIFICATION_TOKEN = your-secure-random-token-here
   ```
   Generate a secure token at: https://www.random.org/strings/

6. Click **"Create Web Service"**

#### Step 3: Get Your URL
After deployment (2-3 minutes), Render gives you a URL:
```
https://ebay-deletion-endpoint-xyz.onrender.com
```

#### Step 4: Configure eBay
In eBay Developer Portal:
- **Endpoint URL**: `https://your-app.onrender.com/marketplace-account-deletion`
- **Verification Token**: The same token you set in environment variables

---

### **Option 3: Deploy to Railway.app (10 minutes - FREE & HTTPS)**

#### Step 1: Create Account
1. Go to https://railway.app
2. Sign up with GitHub (free)

#### Step 2: Deploy
1. Click **"New Project"** → **"Deploy from GitHub repo"**
2. Connect your repository with the endpoint code
3. Railway auto-detects Node.js
4. **Add Environment Variable:**
   - Key: `VERIFICATION_TOKEN`
   - Value: Your secure random token

#### Step 3: Get Your URL
Railway provides: `https://your-app.up.railway.app`

Use: `https://your-app.up.railway.app/marketplace-account-deletion`

---

## 🔐 Verification Token

**What is it?**
A secret string that eBay uses to verify your endpoint is legitimate.

**How to generate:**
```bash
# Option 1: Online
Visit: https://www.random.org/strings/

# Option 2: Command line
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Option 3: Simple but secure
Use: YourAppName-$(date +%s)-SecureToken
```

**Example good tokens:**
- `ebay-reseller-app-1234567890-secure-token`
- `a7f3c9e2b8d4f1a6c5e9d8b7a6c5e4d3`
- `MyResellerApp-Production-2024-Token`

**⚠️ Important:**
- Must be the SAME in your server code AND eBay Developer Portal
- Keep it secret (don't commit to public GitHub)
- At least 20 characters
- Store in environment variable

---

## 📝 Step-by-Step: eBay Developer Portal

### 1. Access Your Application Settings
- Login to https://developer.ebay.com
- Go to "My Account" → "Application Keys"
- Select your application (or create one)

### 2. Configure Deletion Endpoint

Find the **"Event Notification Delivery Method"** section:

**Select:** "Marketplace Account Deletion"

**Enter:**
- **Endpoint URL**: Your HTTPS URL
  ```
  https://your-domain.com/marketplace-account-deletion
  ```
- **Verification Token**: Your secret token
  ```
  your-secure-random-token-12345
  ```

### 3. Test the Endpoint

eBay will:
1. Send a GET request to your endpoint with `?challenge_code=XXX`
2. Expect a SHA-256 hash response
3. Verify the response matches

**If successful:** Green checkmark ✅
**If failed:** Check your server logs

### 4. Save Settings

Click **"Edit"** → **"Save"**

You'll see: **"Email settings successfully saved"**

### 5. Get Your API Key

Now you can access your:
- **App ID** (Client ID)
- **Dev ID**  
- **Cert ID** (Client Secret)

---

## 🧪 Testing Your Endpoint

### Test 1: Health Check
```bash
curl https://your-domain.com/
```

**Expected response:**
```json
{
  "status": "ok",
  "message": "eBay Marketplace Deletion Endpoint Active",
  "timestamp": "2024-03-22T10:00:00.000Z"
}
```

### Test 2: Verification Flow
```bash
curl "https://your-domain.com/marketplace-account-deletion?challenge_code=test123"
```

**Expected response:**
```json
{
  "challengeResponse": "a7f3c9e2b8d4f1a6c5e9d8b7a6c5e4d3b2a1c9e8d7f6a5b4c3e2d1a9b8c7d6e5"
}
```

### Test 3: From eBay Portal

In eBay Developer Portal:
1. After entering endpoint URL and token
2. Click **"Send Test Notification"**
3. Check your server logs
4. Should see verification request

---

## 🏗️ Local Development

### Run Locally (for testing)

```bash
# Navigate to folder
cd ebay-deletion-endpoint

# Install dependencies
npm install

# Set your token
export VERIFICATION_TOKEN="your-test-token-12345"

# Start server
npm start
```

**Server runs on:** http://localhost:3000

**⚠️ Note:** eBay requires HTTPS, so local testing won't work for actual verification. Use ngrok or deploy to get HTTPS.

### Using ngrok for Local Testing

```bash
# Install ngrok: https://ngrok.com

# In terminal 1: Start your server
npm start

# In terminal 2: Create tunnel
ngrok http 3000
```

ngrok gives you: `https://abc123.ngrok.io`

Use: `https://abc123.ngrok.io/marketplace-account-deletion`

---

## 🔒 Security Best Practices

### 1. Use Environment Variables
```javascript
// ✅ Good
const TOKEN = process.env.VERIFICATION_TOKEN;

// ❌ Bad
const TOKEN = "hardcoded-token-123";
```

### 2. Verify Requests (Production)

```javascript
app.post('/marketplace-account-deletion', (req, res) => {
  // Verify request is from eBay
  const signature = req.headers['x-ebay-signature'];
  
  // Verify timestamp to prevent replay attacks
  const timestamp = req.headers['x-ebay-timestamp'];
  
  // Validate signature
  // ... signature validation logic
  
  // Process deletion
});
```

### 3. Log All Requests

```javascript
// Log to file or monitoring service
console.log('Deletion request:', {
  user: notification.username,
  timestamp: new Date(),
  ip: req.ip
});
```

---

## 📊 What Data to Store/Delete

**If you store user data:**
- eBay User ID
- Email addresses
- Purchase history
- Saved searches
- Preferences

**When deletion notification received:**
1. Verify notification authenticity
2. Find user by eBay User ID
3. Delete ALL associated data
4. Log the deletion (for compliance)
5. Send confirmation to eBay

**For this reseller app:**
You're likely NOT storing user data (just using API), so:
- Log the notification
- Return success
- No actual deletion needed

---

## 🎯 Common Issues & Solutions

### Issue 1: "Endpoint verification failed"

**Causes:**
- Verification token mismatch
- Endpoint not responding
- Wrong URL format
- Server not running

**Solutions:**
1. Check token matches exactly (case-sensitive)
2. Test endpoint manually with curl
3. Ensure URL includes `/marketplace-account-deletion`
4. Check server logs for errors

### Issue 2: "SSL certificate error"

**Cause:** Using HTTP instead of HTTPS

**Solution:** Deploy to Render/Railway (they provide HTTPS free)

### Issue 3: "Endpoint timeout"

**Cause:** Server taking too long to respond

**Solution:** Ensure endpoint responds within 3 seconds

### Issue 4: "Cannot reach endpoint"

**Causes:**
- Server crashed
- Port blocked
- DNS not resolving

**Solutions:**
1. Check server is running
2. Verify URL in browser
3. Check deployment logs

---

## 📋 Pre-Deployment Checklist

Before submitting to eBay:

- [ ] Server deployed to HTTPS endpoint
- [ ] Verification token generated and set
- [ ] Environment variable configured
- [ ] Endpoint URL tested manually
- [ ] Health check returns 200 OK
- [ ] Challenge verification works
- [ ] Server logs are accessible
- [ ] Same token in server AND eBay portal
- [ ] URL format correct: `/marketplace-account-deletion`

---

## 🚀 Deployment Comparison

| Platform | Cost | Setup Time | HTTPS | Pros | Cons |
|----------|------|------------|-------|------|------|
| **Webhook.site** | Free | 1 min | ✅ | Instant | Temporary |
| **Render.com** | Free | 15 min | ✅ | Persistent, easy | Cold starts |
| **Railway.app** | Free | 10 min | ✅ | Fast, simple | Limited free tier |
| **Heroku** | Paid | 20 min | ✅ | Reliable | No free tier anymore |
| **Your VPS** | $5/mo | 60 min | ✅ | Full control | Requires setup |

**Recommendation:** Use **Render.com** for free, permanent, production-ready hosting.

---

## 💡 After Getting Your API Key

Once eBay approves your endpoint:

1. **Save your credentials:**
   - App ID (Client ID)
   - Dev ID
   - Cert ID (Client Secret)

2. **Test API access:**
   ```javascript
   const response = await fetch('https://api.ebay.com/buy/browse/v1/item_summary/search?q=jeans', {
     headers: {
       'Authorization': 'Bearer YOUR_ACCESS_TOKEN',
       'X-EBAY-C-MARKETPLACE-ID': 'EBAY_US'
     }
   });
   ```

3. **Update your reseller app:**
   - Add API key to settings
   - Switch from Demo to Live mode
   - Start getting real market data!

---

## 📞 Support

**eBay Developer Support:**
- Forums: https://community.ebay.com/t5/Developer-APIs/ct-p/1116
- Technical Support: https://developer.ebay.com/support

**Deployment Issues:**
- Render: https://render.com/docs
- Railway: https://docs.railway.app

---

## ✅ Summary

**Minimum requirements:**
1. **HTTPS endpoint** at `/marketplace-account-deletion`
2. **Verification token** (20+ character random string)
3. **GET handler** that returns challenge response
4. **POST handler** that accepts deletion notifications

**Recommended approach:**
1. Use Render.com for free HTTPS hosting
2. Deploy the provided server code
3. Generate secure verification token
4. Configure in eBay Developer Portal
5. Test and verify
6. Get your API key!

**Total time:** 15-20 minutes

**Cost:** $0 (using free tier)

---

Good luck! Once your endpoint is verified, you'll have full access to the eBay APIs for your reseller product research tool! 🎉
