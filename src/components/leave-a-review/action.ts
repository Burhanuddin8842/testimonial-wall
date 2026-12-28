'use server';
import {z} from "zod";

export const submitForm = async (formData: FormData) => {
    const formDataSchema = z.object({
        name: z.string(),
    });
    console.log("Form data submitted:", formData);
}