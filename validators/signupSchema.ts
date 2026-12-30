import {  z } from "zod"

export const SignupSchema = z.object(
    {
        username: z.string()
        .min(3, "Username must be at least 3 characters")
        .max(25, "Username must not exceed 25 characters"),
        email: z.string().email("Invalid email"),
        password : z.string().min(8, "Password must be at least 8 characters"),
        confirmPassword: z.string(),
    })
    .refine((data) => data.password == data.confirmPassword, {
        message : "Passwords do not match",
        path: ['confirmPassword']
    })