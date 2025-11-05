const https = require('https');
const { URL } = require('url');

const WEBHOOK_URL = process.env.DISCORD_WEBHOOK_URL;

if (!WEBHOOK_URL) {
  console.error('❌ DISCORD_WEBHOOK_URL environment variable is not set!');
  process.exit(1);
}

function sendWebhookMessage(content, username = 'DoomIXI Bot', avatarURL = null) {
  return new Promise((resolve, reject) => {
    const webhookURL = new URL(WEBHOOK_URL);
    
    const payload = JSON.stringify({
      content: content,
      username: username,
      avatar_url: avatarURL
    });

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
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        if (res.statusCode === 204) {
          console.log(`✅ Message sent successfully!`);
          resolve({ success: true });
        } else {
          console.log(`⚠️ Unexpected status code: ${res.statusCode}`);
          console.log(`Response: ${data}`);
          resolve({ success: false, statusCode: res.statusCode, data });
        }
      });
    });

    req.on('error', (error) => {
      console.error(`❌ Error sending webhook: ${error.message}`);
      reject(error);
    });

    req.write(payload);
    req.end();
  });
}

async function sendStatusUpdate(message) {
  try {
    await sendWebhookMessage(message, 'DoomIXIs Status Bot');
  } catch (error) {
    console.error('Failed to send status update:', error.message);
  }
}

async function sendBotAlert(botName, status, details = '') {
  const statusEmoji = status === 'online' ? '🟢' : status === 'offline' ? '🔴' : '🟡';
  const message = `${statusEmoji} **${botName}** is now **${status}**${details ? `\n${details}` : ''}`;
  
  try {
    await sendWebhookMessage(message, 'DoomIXIs Bot Monitor');
  } catch (error) {
    console.error('Failed to send bot alert:', error.message);
  }
}

async function sendServerStatus(serverName, playerCount, maxPlayers) {
  const message = `🎮 **${serverName}**\n👥 Players: ${playerCount}/${maxPlayers}`;
  
  try {
    await sendWebhookMessage(message, 'DoomIXIs Server Monitor');
  } catch (error) {
    console.error('Failed to send server status:', error.message);
  }
}

async function sendCustomMessage(message, username = 'DoomIXI Bot') {
  try {
    await sendWebhookMessage(message, username);
  } catch (error) {
    console.error('Failed to send custom message:', error.message);
  }
}

async function startBot() {
  console.log('🤖 Discord Webhook Bot Started!');
  console.log('📡 Webhook URL configured and ready');
  console.log('');
  
  await sendStatusUpdate('🚀 **DoomIXIs Discord Bot is now online!**\n\nBot is ready to send updates about:\n• Minecraft bot status\n• Server status\n• Custom messages');
  
  console.log('✅ Initial status message sent!');
  console.log('');
  console.log('📊 Available commands:');
  console.log('  - sendStatusUpdate(message)');
  console.log('  - sendBotAlert(botName, status, details)');
  console.log('  - sendServerStatus(serverName, playerCount, maxPlayers)');
  console.log('  - sendCustomMessage(message, username)');
  console.log('');
  console.log('💡 Bot is running and listening for events...');
  
  setInterval(async () => {
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
    
    console.log(`[${timeString}] Bot is active and monitoring...`);
  }, 300000);
}

startBot().catch(console.error);

module.exports = {
  sendWebhookMessage,
  sendStatusUpdate,
  sendBotAlert,
  sendServerStatus,
  sendCustomMessage
};
