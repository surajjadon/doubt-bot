const { getDb } = require('./database.js');

function getDoubtsCollection() {
  return getDb().collection('doubts');
}
async function createDoubt(doubtDoc) {
  return await getDoubtsCollection().insertOne(doubtDoc);
}
async function findDoubtByThreadId(threadId) {
  return await getDoubtsCollection().findOne({ threadId });
}
async function closeDoubt(threadId) {
  return await getDoubtsCollection().updateOne(
    { threadId },
    { $set: { status: 'CLOSED', closedAt: new Date() } }
  );
}

async function logMessage(threadId, messageObject, authorId, isMentor) {
  const updateDoc = {
    $push: { messages: messageObject },
    $inc: { messageCount: 1 },
  };

  if (isMentor) {
    updateDoc.$addToSet = { mentorIds: authorId };
  }

  return await getDoubtsCollection().updateOne({ threadId }, updateDoc);
}
async function getServerStats(guildId, sinceDate) {
  return await getDoubtsCollection().aggregate([
    { $match: { guildId, createdAt: { $gte: sinceDate } } },
    {
      $project: {
        status: 1,
        createdAt: 1,
        closedAt: 1,
        messageCount: 1,
        timeToClose: { $subtract: ['$closedAt', '$createdAt'] },
      },
    },
    {
      $group: {
        _id: null,
        totalOpened: { $sum: 1 },
        totalClosed: { $sum: { $cond: [{ $eq: ['$status', 'CLOSED'] }, 1, 0] } },
        avgMessages: { $avg: '$messageCount' },
        avgTimeToClose_ms: { $avg: '$timeToClose' },
      },
    },
  ]).toArray();
}

async function getUserStats(guildId, sinceDate, user, type) {
  const matchFilter = {
    guildId,
    createdAt: { $gte: sinceDate },
  };

  if (type === 'mentor') {
    matchFilter.mentorIds = user.id;
  } else {
    matchFilter.studentId = user.id;
  }

  return await getDoubtsCollection().aggregate([
    { $match: matchFilter },
    {
      $group: {
        _id: null,
        totalInvolved: { $sum: 1 },
        totalClosed: { $sum: { $cond: [{ $eq: ['$status', 'CLOSED'] }, 1, 0] } },
        avgMessages: { $avg: '$messageCount' },
      },
    },
  ]).toArray();
}
async function getStudentList() {
  const studentIds = await getDoubtsCollection().distinct('studentId');
  return studentIds;
}

module.exports = {
  createDoubt,
  findDoubtByThreadId,
  closeDoubt,
  logMessage,
  getServerStats,
  getUserStats, 
  getStudentList,
};