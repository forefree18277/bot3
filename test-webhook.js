const https = require('https');
const { URL } = require('url');

const WEBHOOK_URL = process.env.DISCORD_WEBHOOK_URL;

if (!WEBHOOK_URL) {
  console.error('❌ DISCORD_WEBHOOK_URL is not set!');
  process.exit(1);
}

console.log('🧪 Testing Discord Webhook...\n');

const webhookURL = new URL(WEBHOOK_URL);

const testMessage = {
  content: '🎉 **Test Message from DoomIXIs Discord Bot!**\n\nThis is a test to verify the webhook is working correctly.\n\n✅ If you can see this, the bot is configured properly!',
  username: 'DoomIXI Test Bot'
};

const payload = JSON.stringify(testMessage);

const options = {
  hostname: webhookURL.hostname,
  path: webhookURL.pathname + webhookURL.search,
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(payload)
  }
};

const req = https.request(options, (res) => {
  console.log(`Status Code: ${res.statusCode}`);
  
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    if (res.statusCode === 204) {
      console.log('✅ Webhook test successful! Check your Discord channel.');
    } else {
      console.log('⚠️ Unexpected response:');
      console.log(data);
    }
  });
});

req.on('error', (error) => {
  console.error('❌ Error:', error.message);
});

req.write(payload);
req.end();
