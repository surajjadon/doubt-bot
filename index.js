const dotenv = require('dotenv');
dotenv.config({ path: './config.env' });

const { Client, GatewayIntentBits } = require('discord.js');
const { connectToDb } = require('./models/database.js');
const doubtController = require('./Controllers/doubtController.js');
const statsController = require('./Controllers/statsController.js');
const eventController = require('./Controllers/eventController.js');
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
  ],
});
// index.js

// ... (imports and client setup) ...

// --- Event Router: InteractionCreate ---
client.on('interactionCreate', async (interaction) => {
  
  // --- NEW AUTOCOMPLETE ROUTER ---
  if (interaction.isAutocomplete()) {
    if (interaction.commandName === 'stats' && interaction.options.getSubcommand() === 'student') {
      await statsController.handleStudentAutocomplete(interaction); 
    }
    return;
  }
  // --- END OF NEW ROUTER ---

  if (!interaction.isChatInputCommand()) return;
  const { commandName, options } = interaction;

  if (commandName === 'doubt') {
    const subcommand = options.getSubcommand();
    if (subcommand === 'new') {
      await doubtController.handleNewDoubt(interaction, client);
    } else if (subcommand === 'close') {
      await doubtController.handleCloseDoubt(interaction);
    }
  } 
  
  else if (commandName === 'stats') {
    await statsController.handleStats(interaction); 
  }
});

// ... (rest of your file) ...
client.on('messageCreate', async (message) => {
  await eventController.handleMessageCreate(message);
});


client.once('clientReady', async (c) => {
  console.log(`✅ Bot is online! Logged in as ${c.user.tag}`);
});

async function startBot() {
  await connectToDb();
  console.log('🚀 Database connected. Logging in to Discord...');
  client.login(process.env.DISCORD_TOKEN);
}

startBot();