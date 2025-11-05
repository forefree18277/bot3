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
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers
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
          resolve({ success: true });
        } else {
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
  console.log('🤖 DoomIXIs Discord Bot Online!');
  console.log('═══════════════════════════════════════════════');
  console.log(`📝 Bot Username: ${client.user.tag}`);
  console.log(`🆔 Bot ID: ${client.user.id}`);
  console.log(`🌐 Guilds: ${client.guilds.cache.size}`);
  console.log('═══════════════════════════════════════════════');
  console.log('');
  
  await sendWebhook(
    '🚀 **DoomIXIs Discord Bot is now ONLINE!**\n\n' +
    '✅ Full Discord API connected\n' +
    '✅ Webhook integration active\n' +
    '✅ Ready to monitor Minecraft server\n\n' +
    '**Available Commands:**\n' +
    '`!ping` - Check bot status\n' +
    '`!server` - Get server info\n' +
    '`!bots` - List all bots\n' +
    '`!help` - Show all commands',
    'DoomIXIs System'
  );

  console.log('✅ Startup message sent to Discord!');
  console.log('💡 Bot is ready and listening for commands...');
  console.log('');
});

client.on('messageCreate', async (message) => {
  if (message.author.bot) return;

  const content = message.content.toLowerCase();

  if (content === '!ping') {
    const uptime = process.uptime();
    const hours = Math.floor(uptime / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);
    const seconds = Math.floor(uptime % 60);
    
    await message.reply(
      `🏓 Pong!\n` +
      `⏱️ Bot Uptime: ${hours}h ${minutes}m ${seconds}s\n` +
      `📡 Latency: ${client.ws.ping}ms`
    );
  }

  else if (content === '!server') {
    await message.reply(
      `🎮 **DoomIXIs Minecraft Server**\n\n` +
      `📍 Server: neco172.aternos.me:64411\n` +
      `🎯 Version: 1.21.1\n` +
      `👥 Bots: 22 active bots\n` +
      `🔓 Cracked: Allowed\n` +
      `🤖 Bot Population:\n` +
      `  • 2 DoomBots (DoomBot1, DoomBot2)\n` +
      `  • 20 neco bots (neco1-neco20)`
    );
  }

  else if (content === '!bots') {
    await message.reply(
      `🤖 **Active Bot Population** (22 Total)\n\n` +
      `**Primary Bots:**\n` +
      `🟢 DoomBot1\n` +
      `🟢 DoomBot2\n\n` +
      `**Extended Bots:**\n` +
      `🟢 neco1 - neco10 (Group 1)\n` +
      `🟢 neco11 - neco20 (Group 2)\n\n` +
      `✅ All bots connected to Aternos server`
    );
  }

  else if (content === '!help') {
    await message.reply(
      `📖 **DoomIXIs Discord Bot - Command List**\n\n` +
      `**General Commands:**\n` +
      `\`!ping\` - Check bot status and latency\n` +
      `\`!server\` - Display Minecraft server information\n` +
      `\`!bots\` - Show all active Minecraft bots\n` +
      `\`!help\` - Display this help message\n\n` +
      `**Bot Features:**\n` +
      `✅ Real-time status monitoring\n` +
      `✅ Minecraft bot tracking\n` +
      `✅ Server status updates\n` +
      `✅ Webhook integration for notifications`
    );
  }

  else if (content.startsWith('!say ')) {
    const text = message.content.slice(5);
    if (text.length > 0) {
      await sendWebhook(text, 'DoomIXI Message Bot');
      await message.react('✅');
    }
  }

  else if (content === '!status') {
    const guilds = client.guilds.cache.size;
    const users = client.users.cache.size;
    const channels = client.channels.cache.size;
    
    await message.reply(
      `📊 **Bot Statistics**\n\n` +
      `🌐 Servers: ${guilds}\n` +
      `👥 Users: ${users}\n` +
      `📺 Channels: ${channels}\n` +
      `🔌 WebSocket Ping: ${client.ws.ping}ms\n` +
      `💚 Status: Online`
    );
  }
});

client.on('error', (error) => {
  console.error('❌ Discord client error:', error.message);
});

client.on('warn', (info) => {
  console.warn('⚠️ Discord warning:', info);
});

process.on('unhandledRejection', (error) => {
  console.error('❌ Unhandled promise rejection:', error);
});

console.log('🔄 Connecting to Discord...');
client.login(BOT_TOKEN);

module.exports = { client, sendWebhook };
