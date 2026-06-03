import mongoose from 'mongoose';

const connectDb = async (mongoUrl) => {
  try {
    await mongoose.connect(mongoUrl);
    console.log('DataBase Connected');
  } catch (error) {
    console.log(`DataBase Error ${error}`);
  }
};

export default connectDb;
