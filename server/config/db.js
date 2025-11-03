import mongoose from 'mongoose'

const connectDB = async () => {
  try {
    const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://localhost:27017/vitalroute'
    
    const conn = await mongoose.connect(MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    })

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`)
  } catch (error) {
    console.error(`❌ MongoDB connection error: ${error.message}`)
    // In development, continue even if MongoDB is not available
    if (process.env.NODE_ENV !== 'production') {
      console.log('⚠️  Continuing without database connection...')
    } else {
      process.exit(1)
    }
  }
}

export default connectDB

