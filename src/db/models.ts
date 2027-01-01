import mongoose, { Schema } from "mongoose";



const reviewSchema = new Schema({
    name: {
        type: String,
        required: true,
    },
    role: {
        type: String,
        required: true,
    },
    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },
    review:{
        type: String,
        required: true,
    }
})

const Review = mongoose.models.Review || mongoose.model('Review', reviewSchema);

export default Review;