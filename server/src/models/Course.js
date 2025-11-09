import mongoose from 'mongoose';


const LessonSchema = new mongoose.Schema({
title: { type: String, required: true },
type: { type: String, enum: ['video','pdf','link'], default: 'link' },
url: { type: String, required: true },
durationMin: Number,
description: String
}, { _id: false });


const CourseSchema = new mongoose.Schema({
title: { type: String, required: true },
description: String,
category: { type: String, default: 'General' },
thumbnail: String,
trainer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
lessons: [LessonSchema],
isPublished: { type: Boolean, default: true }
}, { timestamps: true });


export default mongoose.model('Course', CourseSchema);