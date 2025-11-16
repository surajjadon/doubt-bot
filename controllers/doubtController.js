const Doubt = require('../models/doubtModel.js');
const dotenv = require('dotenv');
dotenv.config({ path: '../config.env' }); 

const { Collection, ChannelType } = require('discord.js'); // Added ChannelType

const topicChannelMap = new Collection([
  ["programming", process.env.CHANNEL_ID_PROGRAMMING],
  ["", process.env.CHANNEL_ID_MATH],
  ["design", process.env.CHANNEL_ID_DESIGN],
  ["chemistry", process.env.CHANNEL_ID_CHEMISTRY],
  ["others",process.env.CHANNEL_ID_OTHER],
]);

const defaultChannelId = process.env.CHANNEL_ID_OTHER;
const mentorRoleId = process.env.MENTOR_ROLEID;

const topicChoices = Array.from(topicChannelMap.keys()).map(topic => ({
    name: topic.charAt(0).toUpperCase() + topic.slice(1), 
    value: topic,
}));

function findChannelIdByTopic(topic) {
  if (!topic) return defaultChannelId;
  const lowerCaseTopic = topic.toLowerCase();
  for (const [keyword, channelId] of topicChannelMap.entries()) {
    if (lowerCaseTopic.includes(keyword)) {
      return channelId;
    }
  }
  return defaultChannelId;
}

async function handleNewDoubt(interaction, client) {
  try {
    const topic = interaction.options.getString('topic');
    const title = interaction.options.getString('title');
    const user = interaction.user;
     if (!topicChannelMap.has(topic)) {
      topic = 'others';
    }

    await interaction.reply({ content: 'Creating your doubt thread...', ephemeral: true });

    const targetChannelId = findChannelIdByTopic(topic);
    const channel = await client.channels.fetch(targetChannelId);

    const thread = await channel.threads.create({
      name: `[${topic}] - ${title}`,
      autoArchiveDuration: 1440,
      reason: `Doubt created by ${user.tag}`,
    });

    await thread.send(`<@&${mentorRoleId}>: ${user} has a new doubt about "${title}".`);

    const newDoubtDoc = {
      guildId: interaction.guildId,
      channelId: channel.id,
      threadId: thread.id,
      topic,
      title,
      studentId: user.id,
      status: 'OPEN',
      createdAt: new Date(),
      closedAt: null,
      mentorIds: [],
      messageCount: 0,
      messages: [],
    };

    await Doubt.createDoubt(newDoubtDoc); 
    await interaction.editReply({ content: `✅ Your doubt thread has been created: ${thread.toString()}` });
  } catch (err) {
    console.error(err);
    await interaction.editReply({ content: '❌ Something went wrong while creating your thread.' });
  }
}

async function handleCloseDoubt(interaction) {
  try {
    const threadId = interaction.channel.id;
    const user = interaction.user;
    const doubt = await Doubt.findDoubtByThreadId(threadId); 
    if (!doubt) return interaction.reply({ content: 'This is not a doubt thread.', ephemeral: true });
    
    const adminRoleId = process.env.ADMIN_ROLEID;
    const isAdmin = interaction.member.roles.cache.has(adminRoleId);
    const isStudentOwner = doubt.studentId === user.id;

    if (!isAdmin && !isStudentOwner) {
      return interaction.reply({ content: 'You do not have permission to close this thread.', ephemeral: true });
    }

    await Doubt.closeDoubt(threadId); 
    await interaction.reply({ content: '✅ Closing and archiving this thread...' });

    if (interaction.channel.isThread()) await interaction.channel.setArchived(true);
  } catch (err) {
    console.error('Error closing doubt:', err);
    await interaction.reply({ content: 'An error occurred while closing the thread.', ephemeral: true });
  }
}

module.exports = {
  handleNewDoubt,
  handleCloseDoubt,
  topicChoices,
};
