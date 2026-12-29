'use server';
import {z} from "zod";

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
    }else {
        console.log('It was a success!', parsedData.data);
    }
}