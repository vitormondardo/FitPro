import { requireStudent } from '@/lib/auth/studentSession'
import { blogPostSchema } from '@/lib/validation/schemas'
import { listPosts, createPost } from '@/lib/repositories/posts'
import { ok, created, withErrorHandling } from '@/lib/api/response'

export const GET = withErrorHandling(async () => {
  const student = await requireStudent()
  const posts = await listPosts(student.ownerId)
  return ok(posts)
})

export const POST = withErrorHandling(async (req) => {
  const student = await requireStudent()
  const body = blogPostSchema.parse(await req.json())
  const post = await createPost(student.ownerId, student.id, body)
  return created(post)
})
