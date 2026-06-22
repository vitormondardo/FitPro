import { redirect } from 'next/navigation'
import { getSessionStudent } from '@/lib/auth/studentSession'
import { findStudentById } from '@/lib/repositories/students'
import BlogFeed from './BlogFeed'

export default async function StudentBlogPage() {
  const session = await getSessionStudent()
  if (!session) redirect('/aluno/login')

  const student = await findStudentById(session.id)
  if (!student || !student.is_active) redirect('/aluno/login')

  return <BlogFeed student={{ id: student.id, name: student.name }} />
}
