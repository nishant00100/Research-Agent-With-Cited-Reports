import mongoose from 'mongoose';

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB Connected Successfully!");
    } catch(error) {
        console.log("MongoDB connection error: ", error.message);
        process.exit(1); // if error occur application will exit , rather continue working
    }
}

export default connectDB;