'use client'

import { useEffect, useRef, useState } from 'react'
import Card from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { studentApi } from '@/lib/api/studentClient'

const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp']
const MAX_FILE_BYTES = 4 * 1024 * 1024 // 4MB

export default function BlogFeed({ student }) {
  const [posts, setPosts] = useState([])
  const [caption, setCaption] = useState('')
  const [preview, setPreview] = useState(null)
  const [photo, setPhoto] = useState(null) // { data, mime }
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [posting, setPosting] = useState(false)
  const fileInputRef = useRef(null)

  async function load() {
    try {
      setPosts(await studentApi.get('/api/blog/posts'))
    } catch (e) { setError(e.message) }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  function onFileChange(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setError('')

    if (!ALLOWED_MIME.includes(file.type)) {
      setError('Envie uma imagem JPEG, PNG ou WEBP.')
      return
    }
    if (file.size > MAX_FILE_BYTES) {
      setError('A imagem deve ter até 4MB.')
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = reader.result
      const base64 = dataUrl.slice(dataUrl.indexOf(',') + 1)
      setPhoto({ data: base64, mime: file.type })
      setPreview(dataUrl)
    }
    reader.readAsDataURL(file)
  }

  async function onSubmit(e) {
    e.preventDefault()
    if (!photo) {
      setError('Selecione uma foto do exercício.')
      return
    }
    setError('')
    setPosting(true)
    try {
      await studentApi.post('/api/blog/posts', {
        caption,
        photoData: photo.data,
        photoMime: photo.mime,
      })
      setCaption('')
      setPhoto(null)
      setPreview(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
      await load()
    } catch (err) {
      setError(err.message)
    } finally {
      setPosting(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">Olá, {student.name.split(' ')[0]}</h1>
        <p className="mt-1 text-sm text-zinc-600">Compartilhe fotos dos exercícios que você realizou.</p>
      </header>

      <Card className="p-6">
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-700">Foto do exercício</label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={onFileChange}
              className="mt-1.5 block w-full text-sm text-zinc-700"
            />
          </div>

          {preview && (
            <img src={preview} alt="Pré-visualização" className="max-h-72 w-full rounded-lg object-cover" />
          )}

          <div>
            <label className="block text-sm font-medium text-zinc-700">Legenda (opcional)</label>
            <textarea
              value={caption}
              onChange={e => setCaption(e.target.value)}
              rows={2}
              maxLength={500}
              className="mt-1.5 block w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>
          )}

          <Button type="submit" loading={posting}>Publicar</Button>
        </form>
      </Card>

      <div className="space-y-6">
        {loading && <p className="text-sm text-zinc-500">Carregando...</p>}
        {!loading && posts.length === 0 && (
          <Card className="p-8 text-center">
            <p className="text-sm text-zinc-600">Nenhuma foto publicada ainda. Seja o primeiro!</p>
          </Card>
        )}
        {posts.map(p => (
          <Card key={p.id} className="overflow-hidden">
            <img
              src={`data:${p.photoMime};base64,${p.photoData}`}
              alt={p.caption || 'Foto do exercício'}
              className="max-h-[480px] w-full object-cover"
            />
            <div className="p-4">
              <p className="text-sm font-semibold">{p.student_name}</p>
              <p className="text-xs text-zinc-500">{new Date(p.created_at).toLocaleString('pt-BR')}</p>
              {p.caption && <p className="mt-2 text-sm text-zinc-700 whitespace-pre-wrap">{p.caption}</p>}
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
