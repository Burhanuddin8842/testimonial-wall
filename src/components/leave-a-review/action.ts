'use server';
import axios from "axios";
import { z } from "zod";
import { prevState } from "@/lib/types";

export const submitForm = async (prevState: prevState, formData: FormData) => {
    const formDataSchema = z.object({
        name: z.string().nonempty("Name is required"),
        role: z.string().nonempty("Role is required"),
        rating: z.coerce.number().int().min(1, 'please select a rating').max(5),
        review: z.string('Review is required').nonempty('Review is required'),
    });

    const raw = {
        name: String(formData.get("name") ?? ""),
        role: String(formData.get("role") ?? ""),
        rating: String(formData.get("rating") ?? ""),
        review: String(formData.get("review") ?? ""),
    };

    const parsedData = formDataSchema.safeParse(raw);
    if (parsedData.success) {
        const sendDB = await axios.post("http://localhost:3000/api/leave-a-review", parsedData.data);
        const res = await sendDB.data;
        console.log(res);//remove this line after testing
        return res;
    } else {
        return {
            errType: 'validation',
            state: false,
            message: 'Please correct the highlighted fields and try again.',
            data: null,
            fieldErrors: z.flattenError(parsedData.error).fieldErrors,
            values: raw,
        }
    }
}




