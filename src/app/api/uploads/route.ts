import { NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'

export async function POST(req: Request) {
  const formData = await req.formData()
  const files = formData.getAll('images').filter((file): file is File => file instanceof File)

  if (files.length === 0) {
    return NextResponse.json({ error: 'Aucune image fournie' }, { status: 400 })
  }

  const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
  await fs.mkdir(uploadsDir, { recursive: true })

  const imageUrls = [] as string[]

  for (const file of files) {
    const buffer = Buffer.from(await file.arrayBuffer())
    const extension = file.name.split('.').pop()?.toLowerCase() || 'png'
    const filename = `${crypto.randomUUID()}.${extension}`
    const filepath = path.join(uploadsDir, filename)

    await fs.writeFile(filepath, buffer)
    imageUrls.push(`/uploads/${filename}`)
  }

  return NextResponse.json({ imageUrls }, { status: 201 })
}
