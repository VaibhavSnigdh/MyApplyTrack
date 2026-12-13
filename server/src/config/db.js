import dns from 'node:dns';
import mongoose from 'mongoose';

const registerConnectionListeners = () => {
  if (mongoose.connection.listenerCount('error') === 0) {
    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err.message);
    });
  }

  if (mongoose.connection.listenerCount('disconnected') === 0) {
    mongoose.connection.on('disconnected', () => {
      console.warn('MongoDB disconnected.');
    });
  }
};

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri || uri.includes('<username>') || uri.includes('<password>')) {
    throw new Error(
      'MONGODB_URI is missing or still contains placeholder values. Set a valid MongoDB Atlas connection string in your .env file.'
    );
  }

  registerConnectionListeners();

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (err) {
    const isSrvLookupRefused =
      typeof err.message === 'string' && err.message.includes('querySrv ECONNREFUSED');

    if (!isSrvLookupRefused) {
      throw err;
    }

    // On some Windows setups Node's c-ares resolver defaults to 127.0.0.1 and refuses SRV queries.
    dns.setServers(['8.8.8.8', '1.1.1.1']);
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return conn;
  }
};
