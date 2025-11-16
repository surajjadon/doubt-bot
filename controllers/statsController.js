// /controllers/statsController.js
const Doubt = require('../models/doubtModel.js');
const dotenv = require('dotenv');
dotenv.config({ path: '../config.env' });
async function handleStudentAutocomplete(interaction) {
  try {
    const focusedValue = interaction.options.getFocused().toLowerCase();
    const studentIds = await Doubt.getStudentList();
    const users = await Promise.all(
      studentIds.map(id => interaction.client.users.fetch(id).catch(() => null)) 
    );
    const filtered = users
      .filter(user => user && user.username.toLowerCase().startsWith(focusedValue))
      .map(user => ({
        name: user.username, 
        value: user.id 
      }));
    await interaction.respond(filtered.slice(0, 25)); 
  } catch (err) {
    console.error('Error in student autocomplete:', err);
    await interaction.respond([]);
  }
}
async function handleStats(interaction) {
  try {
    const adminRoleId = process.env.ADMIN_ROLEID;
    if (!interaction.member.roles.cache.has(adminRoleId)) {
      return interaction.reply({ content: 'You do not have permission to use this command.', flags: [64] });
    }
    const subcommand = interaction.options.getSubcommand();
    await interaction.reply({ content: 'Fetching stats...', flags: [64] });

    if (subcommand === 'server') {
      await handleServerStats(interaction);
    }

    if (subcommand === 'mentor' || subcommand === 'student') {
      await handleUserStats(interaction, subcommand);
    }

  } catch (err) {
    console.error('Error handling /stats command:', err);
    await interaction.editReply({ content: 'An error occurred while fetching stats.' });
  }
}

async function handleServerStats(interaction) {
  const days = interaction.options.getInteger('days') ?? 7;
  const sinceDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const stats = await Doubt.getServerStats(interaction.guildId, sinceDate);
  if (stats.length === 0) return interaction.editReply({ content: 'No data found for that period.' });
  
  const reply = formatServerStats(stats[0], days);
  return interaction.editReply({ content: reply, flags: [64] });
}
async function handleUserStats(interaction, type) {
  try {
    let user;
    if (type === 'mentor') {
      user = interaction.options.getUser('user');
    } else {
      const userId = interaction.options.getString('user');
      user = await interaction.client.users.fetch(userId);
    }

    const days = interaction.options.getInteger('days') ?? 30;
    const sinceDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    
    const stats = await Doubt.getUserStats(interaction.guildId, sinceDate, user, type);
    if (stats.length === 0) return interaction.editReply({ content: `No data found for ${user.tag} in that period.` });
  
    const reply = formatUserStats(stats[0], user, days, type);
    return interaction.editReply({ content: reply, flags: [64] });
  } catch (err) {
    console.error(`Error in handleUserStats (${type}):`, err);
    await interaction.editReply({ content: 'An error occurred fetching user stats.' });
  }
}

function formatServerStats(s, days) {
  const avgTime = s.avgTimeToClose_ms ? (s.avgTimeToClose_ms / 3600000).toFixed(1) + ' hours' : 'N/A';
  return `## 📊 Server Stats (Last ${days} Days)
- **Doubts Opened:** ${s.totalOpened}
- **Doubts Closed:** ${s.totalClosed}
- **Avg. Messages / Doubt:** ${s.avgMessages.toFixed(1)}
- **Avg. Time to Close:** ${avgTime}`;
}

function formatUserStats(s, user, days, type) {
  const noun = (type === 'mentor') ? 'Participated In' : 'Opened';
  return `## 📈 ${type.charAt(0).toUpperCase() + type.slice(1)} Stats (Last ${days} Days)
**User:** ${user.tag}
- **Doubts ${noun}:** ${s.totalInvolved}
- **Total Closed:** ${s.totalClosed}
- **Avg. Messages / Doubt:** ${s.avgMessages.toFixed(1)}`;
}

module.exports = {
  handleStats,
  handleStudentAutocomplete, 
};