const Doubt = require('../models/doubtModel');
const dotenv = require('dotenv');
dotenv.config({ path: '../config.env' }); 
async function handleMessageCreate(message) {
  if (message.author.bot || !message.channel.isThread()) return;

  try {
    
    const doubt = await Doubt.findDoubtByThreadId(message.channel.id);
    if (!doubt) return;
    const messageObject = {
      authorId: message.author.id,
      timestamp: new Date(message.createdTimestamp),
      length: message.content.length,
      hasAttachment: message.attachments.size > 0,
    };

    const mentorRoleId = process.env.MENTOR_ROLEID;
    const isMentor = message.member.roles.cache.has(mentorRoleId);

    await Doubt.logMessage(message.channel.id, messageObject, message.author.id, isMentor);
   

  } catch (err) {
    console.error('Error logging message:', err);
  }
}

module.exports = {
  handleMessageCreate,
};