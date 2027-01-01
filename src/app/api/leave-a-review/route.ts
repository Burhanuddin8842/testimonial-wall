import { connectDB } from "@/db/connection";
import Review from "@/db/models";


export async function POST(req: Request) {
    try {
        const { name, role, rating, review } = await req.json();
        await   connectDB();
        const sendReview = await Review.create({ name, role, rating, review });
        return Response.json({
            errType: 'dbSuccess',
            state: true,
            message: "Review submitted successfully",
            data: sendReview,
        }, { status: 201 });
    } catch (error) {
        console.error("Failed to submit review:", error);
        return Response.json({
            errType: 'dbFailure',
            state: false,
            message: `Failed to submit review. Please try again later. Error: ${error}`,
            data: null,
        }, { status: 500 });
    }

}