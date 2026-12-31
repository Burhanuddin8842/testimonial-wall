import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI!, {
        dbName: process.env.DB_NAME,
    });
    console.log(`MongoDB Connected:`);
    } catch (error) {
    console.error(`Error: ${error}`);}
}