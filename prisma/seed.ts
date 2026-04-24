import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient({ errorFormat: 'pretty' })

async function main() {
  const alice = await prisma.user.create({
    data: {
      name:     'Alice Martin',
      email:    'alice@demo.com',
      password: await bcrypt.hash('password', 12),
    },
  })

  const bob = await prisma.user.create({
    data: {
      name:     'Bob Dupont',
      email:    'bob@demo.com',
      password: await bcrypt.hash('password', 12),
    },
  })

  await prisma.item.create({
    data: {
      userId:           alice.id,
      title:            'Guitare acoustique Yamaha',
      description:      'F310 en excellent état, avec housse incluse.',
      category:         'Musique',
      condition:        'good',
      type:             'offer',
      wantedDescription:'Vélo ou matériel photo',
      wantedCategory:   'Sport',
    },
  })

  await prisma.item.create({
    data: {
      userId:      bob.id,
      title:       'Vélo de ville 7 vitesses',
      description: 'Cadre aluminium, freins à disque, bon état général.',
      category:    'Sport',
      condition:   'good',
      type:        'offer',
    },
  })

  console.log('Seed terminé — alice@demo.com / bob@demo.com (password: password)')
}

main().finally(() => prisma.$disconnect())