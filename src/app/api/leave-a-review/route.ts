import { connectDB } from "@/db/connection";
import Review from "@/db/models";


export async function POST(req: Request) {
    try {
        const { name, role, rating, review } = await req.json();
        await   connectDB();
        const sendReview = await Review.create({ name, role, rating, review });
        return Response.json({
            state: true,
            message: "Review submitted successfully",
            data: sendReview,
        }, { status: 201 });
    } catch (error) {
        console.error("Failed to submit review:", error);
        return Response.json({
            state: false,
            message: "Failed to submit review",
        }, { status: 500 });
    }

}