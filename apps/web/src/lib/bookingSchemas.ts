import { z } from 'zod'

export const bookingSchema = z.object({
  package_id: z.string().min(1, 'Choose a package to book.'),
  full_name: z
    .string()
    .trim()
    .min(2, 'Enter your full name.')
    .max(255, 'Name is too long.'),
  email: z.email('Enter a valid email address.'),
  phone: z
    .string()
    .trim()
    .min(6, 'Enter a phone or WhatsApp number.')
    .max(40, 'Phone number is too long.'),
  business_name: z.string().trim().max(255, 'Business name is too long.'),
  city: z.string().trim().min(2, 'Enter your city.').max(120, 'City is too long.'),
  notes: z.string().trim().max(3000, 'Notes are too long.'),
})

export type BookingFieldErrors = Record<string, string>

export function collectBookingFieldErrors(
  error: z.ZodError,
): BookingFieldErrors {
  const result: BookingFieldErrors = {}
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? 'form')
    if (!result[key]) {
      result[key] = issue.message
    }
  }
  return result
}
