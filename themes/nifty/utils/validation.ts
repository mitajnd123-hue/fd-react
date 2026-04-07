import * as z from 'zod';

// Reusable basic schemas
export const emailSchema = z.string().email('Invalid email address').min(1, 'Email is required');
export const passwordSchema = z.string().min(8, 'Password must be at least 8 characters');
export const lockPinSchema = z.string().length(6, 'Lock PIN must be 6 characters');
export const requiredSchema = (fieldName: string) => z.string().min(1, `${fieldName} is required`);

// Login Form Schema
export const loginSchema = z.object({
    username: z.string().min(1, 'Username is required'),
    password: z.string().min(1, 'Password is required'), // Login might not require 8 chars if it's a simple check
});

export type LoginFormData = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({
    username: z.string().min(1, 'Username is required'),
});

export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z.object({
    newPassword: passwordSchema,
    confirmPassword: passwordSchema,
}).refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Confirm password must match new password.',
    path: ['confirmPassword'],
});

export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

// Block Styled Form Schema
export const blockStyledFormSchema = z.object({
    email: emailSchema,
    password: passwordSchema,
    address: requiredSchema('Address'),
    address2: z.string().optional(),
    city: requiredSchema('City'),
    state: z.string().refine((val) => val !== 'Choose...', 'Please select a state'),
    zip: z.string().min(5, 'Zip code must be at least 5 characters'),
    checkMeOut: z.boolean().refine((val) => val === true, 'You must check this box'),
    profileImage: z.any()
        .refine((files) => files?.length > 0, "Profile image is required")
        .refine((files) => files?.[0]?.size <= 5000000, `Max file size is 5MB.`),
});

//Change password Form validation..
export const changePasswordSchema = z.object({
    currentPassword: passwordSchema,
    newPassword: passwordSchema,
    retypePassword: passwordSchema
}).refine((data) => data.newPassword === data.retypePassword, {
    message: "Retyped password must match the new password.",
    path: ["retypePassword"],
});

export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;

//Change lock PIN Form validation..
export const changeLockPinSchema = z.object({
    currentPin: lockPinSchema,
    newPin: lockPinSchema,
    confirmPin: lockPinSchema
}).refine((data) => data.newPin === data.confirmPin, {
    message: "Confirm PIN must match the new PIN.",
    path: ["confirmPin"],
});

export type ChangeLockPinFormData = z.infer<typeof changeLockPinSchema>;

//New lock PIN Form validation..
export const newLockPinSchema = z.object({
    currentPin: lockPinSchema,
    newPin: lockPinSchema,
    confirmPin: lockPinSchema
}).refine((data) => data.newPin === data.confirmPin, {
    message: "Confirm PIN must match the new PIN.",
    path: ["confirmPin"],
});

export type NewLockPinFormData = z.infer<typeof newLockPinSchema>;

//Forgot lock PIN Form validation..
export const forgotLockPinSchema = z.object({
    newPin: lockPinSchema,
    confirmPin: lockPinSchema
}).refine((data) => data.newPin === data.confirmPin, {
    message: "Confirm PIN must match the new PIN.",
    path: ["confirmPin"],
});
 
export type ForgotLockPinFormData = z.infer<typeof forgotLockPinSchema>;

export type BlockStyledFormData = z.infer<typeof blockStyledFormSchema>;

export const contactInfoSchema = z.object({
    personalEmail: z
        .string()
        .min(1, 'Email is required')
        .email('Invalid email address'),
    phone: z
        .string()
        .min(1, 'Phone number is required')
        .regex(/^\+?[0-9\s\-()]+$/, 'Invalid phone number format'),
    emergencyContact: z
        .string()
        .min(1, 'Emergency contact is required')
        .regex(/^\+?[0-9\s\-()]+$/, 'Invalid emergency contact number'),
    streetAddress1: z.string().min(1, 'Street Address 1 is required'),
    streetAddress2: z.string().min(1, 'Street Address 2 is required'),
    city: z.string().min(1, 'City is required'),
    postalCode: z.string().min(1, 'Postal Code is required'),
    countryCode: z.string().min(1, 'Country is required'),
});

export type ContactInfoFormData = z.infer<typeof contactInfoSchema>;

// Personal Info Form validation..
export const personalInfoSchema = z.object({
    firstName: z.string().min(1, "First name is required"),
    middleName: z.string().min(1, "Middle name is required"),
    lastName: z.string().min(1, "Last name is required"),
    dateOfBirth: z.string().min(1, "Date of birth is required"),
    gender: z.string().min(1, "Gender is required"),
    maritalStatus: z.string().min(1, "Marital status is required"),
    countryCode: z.string().min(1, "Country is required"),
});

export type PersonalInfoFormData = z.infer<typeof personalInfoSchema>;
