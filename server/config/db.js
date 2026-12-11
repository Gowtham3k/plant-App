const mongoose = require('mongoose');
const env = require('./env');

async function connectDB() {
  if (!env.mongoUri) {
    throw new Error('MONGODB_URI is required.');
  }

  const isAtlas = env.mongoUri.startsWith('mongodb+srv://') || env.mongoUri.includes('mongodb.net');
  mongoose.set('strictQuery', true);

  const connectOpts = {
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 45000,
    family: 4,
  };
  if (env.mongoDbName) {
    connectOpts.dbName = env.mongoDbName;
  } else {
    const uriWithoutQuery = env.mongoUri.split('?')[0];
    const hasPathDb = /^mongodb(?:\+srv)?:\/\/[^/]+\/[^/]+/.test(uriWithoutQuery);
    if (!hasPathDb) {
      connectOpts.dbName = 'greenbuddy_store';
    }
  }

  try {
    const conn = await mongoose.connect(env.mongoUri, connectOpts);
    console.log(
      `${isAtlas ? 'MongoDB Atlas' : 'MongoDB'} connected: ${conn.connection.host} (db: ${conn.connection.name})`
    );
    return conn;
  } catch (err) {
    if (isAtlas) {
      console.error(
        'MongoDB Atlas connection failed. Check Network Access IP allowlist (e.g. 0.0.0.0/0 for dev), username/password encoding in MONGODB_URI, and DNS access.'
      );
    }
    throw err;
  }
}

module.exports = connectDB;
