export type prevState = {
    errType: string | null,
    state: boolean,
    message: string,
    data: any
    fieldErrors?: {
        name?: string[],
        role?: string[],
        rating?: string[],
        review?: string[] 
    },
    values?: {
        name?: string,
        role?: string,
        rating?: string,
        review?: string
    }
}

