import { z } from 'zod'

const isValidCalendarDate = (value) => {
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  )
}

export const postSchema = z.object({
  title: z
    .string()
    .min(3, 'Минимум 3 символа')
    .max(100, 'Максимум 100 символов'),
  body: z
    .string()
    .min(10, 'Минимум 10 символов')
    .max(1000, 'Максимум 1000 символов'),
  userId: z.coerce.number().int().positive('Укажите положительный ID автора'),
  tags: z
    .array(
      z.object({
        value: z
          .string()
          .min(2, 'Минимум 2 символа')
          .max(20, 'Максимум 20 символов'),
      }),
    )
    .min(1, 'Добавьте хотя бы один тег')
    .max(5, 'Можно добавить не более 5 тегов')
    .transform((tags) => tags.map(({ value }) => value)),
  status: z.enum(['draft', 'published'], {
    error: 'Выберите статус публикации',
  }),
  publishDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Введите корректную дату')
    .refine(isValidCalendarDate, 'Введите корректную дату')
    .refine(
      (value) => {
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        return new Date(`${value}T00:00:00`).getTime() >= today.getTime()
      },
      'Дата не может быть в прошлом',
    ),
})

export function getTodayDate() {
  const today = new Date()
  const offset = today.getTimezoneOffset()
  return new Date(today.getTime() - offset * 60_000).toISOString().slice(0, 10)
}

export const defaultPostValues = {
  title: '',
  body: '',
  userId: 1,
  tags: [{ value: '' }],
  status: 'draft',
  publishDate: getTodayDate(),
}

export function toPostFormValues(post) {
  return {
    ...defaultPostValues,
    ...post,
    tags: (Array.isArray(post.tags) && post.tags.length > 0 ? post.tags : ['blog'])
      .map((value) => ({ value })),
    status: post.status === 'draft' ? 'draft' : 'published',
    publishDate: post.publishDate || getTodayDate(),
  }
}
