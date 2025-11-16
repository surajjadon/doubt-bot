const dotenv = require('dotenv');
dotenv.config({ path: '../config.env' }); 
const { topicChoices } = require('../Controllers/doubtController');

const { REST, Routes, SlashCommandBuilder } = require('discord.js');
const doubtCommand = new SlashCommandBuilder()
  .setName('doubt')
  .setDescription('Manages doubt threads')
  .addSubcommand(subcommand =>
    subcommand
      .setName('new')
      .setDescription('Create a new doubt thread')
      .addStringOption(option =>
        option
          .setName('topic')
          .setDescription('The topic of your doubt (e.g., programming, math)')
          .setRequired(true)
          .addChoices(...topicChoices) 
      )
      .addStringOption(option =>
        option
          .setName('title')
          .setDescription('A short title for your doubt')
          .setRequired(true)
      )
  )
  .addSubcommand(subcommand =>
    subcommand
      .setName('close')
      .setDescription('Closes the current doubt thread')
  );


const statsCommand = new SlashCommandBuilder()
  .setName('stats')
  .setDescription('Show statistics (Admin only)')
  .addSubcommand(subcommand =>
    subcommand
      .setName('server')
      .setDescription('Show server-wide doubt stats')
      .addIntegerOption(option =>
        option.setName('days')
          .setDescription('How many days back to look (default: 7)')
          .setRequired(false))
  )
  .addSubcommand(subcommand =>
    subcommand
      .setName('mentor')
      .setDescription('Show stats for a specific mentor')
      .addUserOption(option =>
        option.setName('user')
          .setDescription('The mentor to check')
          .setRequired(true))
      .addIntegerOption(option =>
        option.setName('days')
          .setDescription('How many days back to look (default: 30)')
          .setRequired(false))
  )
  .addSubcommand(subcommand =>
    subcommand
      .setName('student')
      .setDescription('Show stats for a specific student')
      .addStringOption(option => 
        option.setName('user')
          .setDescription('The student to check (starts typing to search)')
          .setRequired(true)
          .setAutocomplete(true))
      .addIntegerOption(option =>
        option.setName('days')
          .setDescription('How many days back to look (default: 30)')
          .setRequired(false))
  );

const commands = [doubtCommand.toJSON(), statsCommand.toJSON()];
const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

(async () => {
  try {
    console.log('Started refreshing application (/) commands.');
    const APP_ID = '1431267065725063178';
    const GUILD_ID = '1431269419052695635';

    await rest.put(
      Routes.applicationGuildCommands(APP_ID, GUILD_ID),
      { body: commands },
    );

    console.log('Successfully reloaded application (/) commands.');
  } catch (error) {
    console.error(error);
  }
})();