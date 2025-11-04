import mongoose from 'mongoose';

// Suppress deprecation warnings
mongoose.set('strictQuery', true);

const connectDB = async () => {
  try {
    const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://localhost:27017/vitalroute';
    
    const connectionOptions = {
      maxPoolSize: 10, // Maximum number of connections in the connection pool
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
      socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
    };

    const conn = await mongoose.connect(MONGO_URI, {});
    
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    
    // Set up event listeners for the connection
    mongoose.connection.on('connected', () => {
      console.log('Mongoose connected to DB');
    });
    
    mongoose.connection.on('error', (err) => {
      console.error('Mongoose connection error:', err);
    });
    
    mongoose.connection.on('disconnected', () => {
      console.log('Mongoose disconnected');
    });
    
    return conn;
  } catch (error) {
    console.error(`❌ MongoDB connection error: ${error.message}`);
    // In development, continue even if MongoDB is not available
    if (process.env.NODE_ENV !== 'production') {
      console.log('⚠️  Continuing without database connection...');
      // Return a mock connection for development
      return { connection: { host: 'localhost' } };
    } else {
      console.error('❌ Fatal error: Could not connect to MongoDB in production');
      process.exit(1);
    }
  }
};

export default connectDB;
