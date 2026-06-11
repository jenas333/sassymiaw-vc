require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Client, GatewayIntentBits, Collection } = require('discord.js');
const config = require('./config.json');

// start server (for Replit uptime)
try { require('./server'); } catch (e) {}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildVoiceStates
  ]
});

client.commands = new Collection();
client.queue = new Map(); // music queue per guild

// Load commands
const commandFolders = fs.readdirSync('./commands');
for (const folder of commandFolders) {
  const files = fs.readdirSync(path.join('commands', folder)).filter(f => f.endsWith('.js'));
  for (const file of files) {
    const cmd = require(path.join(__dirname, 'commands', folder, file));
    if (cmd && cmd.name) client.commands.set(cmd.name, cmd);
  }
}

client.on('ready', () => {
  console.log(`✅ ${client.user.tag} sudah online!`);
  client.user.setActivity(`${config.prefix}help`, { type: 0 });
});

client.on('messageCreate', async message => {
  if (message.author.bot || !message.guild) return;
  const prefix = process.env.PREFIX || config.prefix || '!';
  if (!message.content.startsWith(prefix)) {
    // basic autoresponder example
    const lc = message.content.toLowerCase();
    if (lc.includes('halo bot') || lc.includes('hi bot')) {
      return message.reply('Halo! Ada yang bisa kubantu? 😄');
    }
    return;
  }
  const args = message.content.slice(prefix.length).trim().split(/ +/);
  const commandName = args.shift().toLowerCase();
  const command = client.commands.get(commandName);
  if (!command) return;
  try {
    await command.execute({ client, message, args });
  } catch (err) {
    console.error(err);
    message.reply('Terjadi error saat menjalankan perintah.');
  }
});

client.login(process.env.TOKEN);
