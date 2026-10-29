import { z } from 'zod';

const getTodayDateString = () => new Date().toISOString().split('T')[0];

export const appointmentSchema = z.object({
  specialityId: z.string().min(1, 'Please select a medical speciality'),
  doctorId: z.coerce.number().positive('Please select a valid consultant physician'),
  appointmentDate: z
    .string()
    .min(1, 'Please select an appointment date')
    .refine((val) => {
      const today = getTodayDateString();
      return val >= today;
    }, 'Appointment date must be today or in the future'),
  timeSlot: z.string().min(1, 'Please select a time slot'),
  patientName: z
    .string()
    .min(2, 'Full name must be at least 2 characters')
    .max(150, 'Full name must not exceed 150 characters'),
  patientEmail: z
    .string()
    .email('Please enter a valid email address')
    .max(150, 'Email must not exceed 150 characters'),
  patientPhone: z
    .string()
    .min(10, 'Phone number must be at least 10 digits')
    .max(20, 'Phone number cannot exceed 20 characters')
    .regex(/^[0-9+\-\s()]+$/, 'Please enter a valid phone number'),
  dateOfBirth: z
    .string()
    .min(1, 'Date of birth is required')
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date of birth must be in YYYY-MM-DD format')
    .refine((val) => {
      const today = getTodayDateString();
      return val <= today;
    }, 'Date of birth cannot be in the future'),
  gender: z.enum(['Male', 'Female', 'Other'], {
    errorMap: () => ({ message: 'Please select gender (Male, Female, or Other)' }),
  }),
  reasonForVisit: z
    .string()
    .max(500, 'Reason cannot exceed 500 characters')
    .optional()
    .or(z.literal('')),
  isFirstVisit: z.boolean().default(true),
});
