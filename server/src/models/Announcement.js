import mongoose from 'mongoose';


const AnnouncementSchema = new mongoose.Schema({
title: { type: String, required: true },
body: { type: String, required: true },
audience: { type: String, enum: ['all','learners','trainers'], default: 'all' }
}, { timestamps: true });


export default mongoose.model('Announcement', AnnouncementSchema);