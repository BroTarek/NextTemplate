import { z } from 'zod'

// Skill item schema for useFieldArray
export const skillItemSchema = z.object({
  name: z.string().min(1, { message: 'Skill name is required' }),
  level: z.enum(['beginner', 'intermediate', 'expert'], {
    required_error: 'Select a proficiency level',
  }),
})

export type SkillItem = z.infer<typeof skillItemSchema>

// Role specific schemas (Discriminated Union)
const developerRoleSchema = z.object({
  role: z.literal('developer'),
  githubUrl: z
    .string()
    .min(1, { message: 'GitHub URL is required' })
    .url({ message: 'Must be a valid URL (e.g. https://github.com/username)' }),
  primaryStack: z.enum(['frontend', 'backend', 'fullstack'], {
    required_error: 'Select your primary stack',
  }),
})

const designerRoleSchema = z.object({
  role: z.literal('designer'),
  portfolioUrl: z
    .string()
    .min(1, { message: 'Portfolio URL is required' })
    .url({ message: 'Must be a valid URL (e.g. https://dribbble.com/designer)' }),
  designTool: z.enum(['figma', 'adobe_xd', 'sketch'], {
    required_error: 'Select your primary design tool',
  }),
})

const managerRoleSchema = z.object({
  role: z.literal('manager'),
  teamSize: z.coerce
    .number({ invalid_type_error: 'Must be a valid number' })
    .min(1, { message: 'Team size must be at least 1' }),
  managementStyle: z.enum(['agile', 'kanban', 'waterfall'], {
    required_error: 'Select a management style',
  }),
})

const roleDiscriminatedUnion = z.discriminatedUnion('role', [
  developerRoleSchema,
  designerRoleSchema,
  managerRoleSchema,
])

// Base Info Schema
const baseFormSchema = z.object({
  firstName: z.string().min(2, { message: 'First name must be at least 2 characters' }),
  lastName: z.string().min(2, { message: 'Last name must be at least 2 characters' }),
  email: z.string().email({ message: 'Invalid email address' }),
  hasWorkExperience: z.boolean().default(false),
  currentCompany: z.string().optional(),
  yearsExperience: z.coerce.number().optional(),
  skills: z.array(skillItemSchema).min(1, { message: 'Please add at least one skill' }),
})

// Combined Schema with Conditional Validation Refinement
export const v4FormSchema = baseFormSchema
  .and(roleDiscriminatedUnion)
  .superRefine((data, ctx) => {
    if (data.hasWorkExperience) {
      if (!data.currentCompany || data.currentCompany.trim() === '') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Company name is required when experience is checked',
          path: ['currentCompany'],
        })
      }
      if (data.yearsExperience === undefined || Number(data.yearsExperience) < 1) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Years of experience must be at least 1',
          path: ['yearsExperience'],
        })
      }
    }
  })

export type V4FormValues = z.infer<typeof v4FormSchema>

export const defaultV4FormValues: Partial<V4FormValues> = {
  firstName: '',
  lastName: '',
  email: '',
  role: 'developer',
  githubUrl: '',
  primaryStack: 'fullstack',
  hasWorkExperience: false,
  currentCompany: '',
  yearsExperience: 0,
  skills: [{ name: 'TypeScript', level: 'expert' }],
}
