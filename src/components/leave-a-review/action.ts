'use server';
import { connectDB } from "@/db/connection";
import {z} from "zod";

export const submitForm = async (formData: FormData) => {
    connectDB();
    const formDataSchema = z.object({
        name: z.string(),
    });
    console.log("Form data submitted:", formData);
}