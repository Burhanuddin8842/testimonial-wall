'use server';
import axios from "axios";
import { z } from "zod";
import { toast } from "../ui/toast";

export const submitForm = async (formData: FormData) => {
    const formDataSchema = z.object({
        name: z.string(),
        role: z.string(),
        rating: z.coerce.number().int().min(1).max(5),
        review: z.string(),
    });

    const parsedData = formDataSchema.safeParse({
        name: formData.get("name"),
        role: formData.get("role"),
        rating: formData.get("rating"),
        review: formData.get("review"),
    })
    if (!parsedData.success) {
        throw new Error("Invalid form data");
    } else {
        const sendDB = await axios.post("http://localhost:3000/api/leave-a-review", parsedData.data);
        const res = await sendDB.data;
        console.log(res);
    }
}