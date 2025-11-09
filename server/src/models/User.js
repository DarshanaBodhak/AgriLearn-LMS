import mongoose from 'mongoose';


const UserSchema = new mongoose.Schema({
name: { type: String, required: true },
email: { type: String, unique: true, required: true, lowercase: true },
passwordHash: { type: String, required: true },
role: { type: String, enum: ['admin','trainer','learner'], default: 'learner' }
}, { timestamps: true });


export default mongoose.model('User', UserSchema);