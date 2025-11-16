
const { MongoClient } = require('mongodb');
const dotenv = require('dotenv');

dotenv.config({ path: '../config.env' }); 

const uri = process.env.DATABASE;
const client = new MongoClient(uri);

let db; 
async function connectToDb() {
  try {
    await client.connect();
    db = client.db('doubtBotDb');
    console.log('Successfully connected to MongoDB!');
  } catch (e) {
    console.error('Failed to connect to MongoDB', e);
    process.exit(1);
  }
}

function getDb() {
  if (!db) {
    throw new Error('Database not initialized!');
  }
  return db;
}
module.exports = { connectToDb, getDb };