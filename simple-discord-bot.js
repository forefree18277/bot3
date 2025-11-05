const { Client, GatewayIntentBits } = require('discord.js');
const https = require('https');
const { URL } = require('url');

const BOT_TOKEN = process.env.DISCORD_BOT_TOKEN;
const WEBHOOK_URL = process.env.DISCORD_WEBHOOK_URL;

if (!BOT_TOKEN) {
  console.error('❌ DISCORD_BOT_TOKEN environment variable is not set!');
  process.exit(1);
}

if (!WEBHOOK_URL) {
  console.error('❌ DISCORD_WEBHOOK_URL environment variable is not set!');
  process.exit(1);
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds
  ]
});

function sendWebhook(content, username = 'DoomIXI Bot', avatarURL = null) {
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
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        if (res.statusCode === 204) {
          console.log('✅ Webhook message sent successfully!');
          resolve({ success: true });
        } else {
          console.log(`⚠️ Webhook status: ${res.statusCode}`);
          resolve({ success: false, statusCode: res.statusCode, data });
        }
      });
    });

    req.on('error', (error) => {
      console.error(`❌ Webhook error: ${error.message}`);
      reject(error);
    });

    req.write(payload);
    req.end();
  });
}

client.once('ready', async () => {
  console.log('');
  console.log('═══════════════════════════════════════════════');
  console.log('🤖 DoomIXIs Discord Bot ONLINE!');
  console.log('═══════════════════════════════════════════════');
  console.log(`📝 Username: ${client.user.tag}`);
  console.log(`🆔 Bot ID: ${client.user.id}`);
  console.log(`🌐 Servers: ${client.guilds.cache.size}`);
  console.log(`🟢 Status: Ready`);
  console.log('═══════════════════════════════════════════════');
  console.log('');
  
  await sendWebhook(
    '🚀 **DoomIXIs Discord Bot is now ONLINE!**\n\n' +
    `✅ Bot: **${client.user.tag}**\n` +
    `✅ Connected to ${client.guilds.cache.size} server(s)\n` +
    `✅ Webhook integration active\n\n` +
    '**System Status:**\n' +
    '🎮 Minecraft Server: Running\n' +
    '🤖 Bot Population: 22 bots active\n' +
    '📡 Discord Integration: Online',
    'DoomIXIs System'
  );

  console.log('✅ Startup notification sent to Discord!');
  console.log('💡 Bot is now monitoring and ready to send updates...');
  console.log('');
  
  setInterval(async () => {
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
    console.log(`[${timeString}] ✅ Bot active - ${client.guilds.cache.size} server(s) connected`);
  }, 600000);
});

client.on('guildCreate', async (guild) => {
  console.log(`✅ Joined new server: ${guild.name} (ID: ${guild.id})`);
  await sendWebhook(
    `✅ **Bot joined new server!**\n\n` +
    `📝 Server: ${guild.name}\n` +
    `👥 Members: ${guild.memberCount}`,
    'DoomIXIs System'
  );
});

client.on('error', (error) => {
  console.error('❌ Discord client error:', error.message);
});

client.on('warn', (info) => {
  console.warn('⚠️ Discord warning:', info);
});

process.on('unhandledRejection', (error) => {
  console.error('❌ Unhandled error:', error.message);
});

console.log('🔄 Connecting to Discord...');
console.log('');
client.login(BOT_TOKEN);

async function sendStatusUpdate(message) {
  await sendWebhook(message, 'DoomIXIs Status Bot');
}

async function sendBotAlert(botName, status, details = '') {
  const statusEmoji = status === 'online' ? '🟢' : status === 'offline' ? '🔴' : '🟡';
  const message = `${statusEmoji} **${botName}** is now **${status}**${details ? `\n${details}` : ''}`;
  await sendWebhook(message, 'DoomIXIs Bot Monitor');
}

async function sendServerStatus(serverName, playerCount, maxPlayers) {
  const message = `🎮 **${serverName}**\n👥 Players: ${playerCount}/${maxPlayers}`;
  await sendWebhook(message, 'DoomIXIs Server Monitor');
}

module.exports = { 
  client, 
  sendWebhook,
  sendStatusUpdate,
  sendBotAlert,
  sendServerStatus
};
