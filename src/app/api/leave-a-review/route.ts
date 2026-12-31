import { connectDB } from "@/db/connection";
import Review from "@/db/models";


export async function POST(req: Request) {
    try {
        const { name, role, rating, review } = await req.json();
        await   connectDB();
        const sendReview = await Review.create({ name, role, rating, review });
        return Response.json(sendReview, { status: 201 });
    } catch (error) {
        return Response.json({ error: "Failed to submit review" }, { status: 500 });
    }

}