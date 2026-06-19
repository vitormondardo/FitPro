import { requireUser } from '@/lib/auth/session'
import { getOwnerStats } from '@/lib/repositories/workouts'
import { listStudents } from '@/lib/repositories/students'
import { ok, withErrorHandling } from '@/lib/api/response'

export const GET = withErrorHandling(async () => {
  const user = await requireUser()
  const [stats, students] = await Promise.all([
    getOwnerStats(user.id),
    listStudents(user.id),
  ])
  return ok({ stats, recentStudents: students.slice(0, 5) })
})
