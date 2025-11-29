import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const passwordHash = await bcrypt.hash('Password123!', 10)

  // Create sample user
  const user = await prisma.user.upsert({
    where: { email: 'user@example.com' },
    update: {},
    create: {
      email: 'user@example.com',
      name: 'John Doe',
      password: passwordHash,
      role: 'founder',
    },
  })

  // Create sample posts
  await prisma.post.upsert({
    where: { id: 1 },
    update: {},
    create: {
      title: 'Welcome to Our App',
      content: 'This is a sample post to demonstrate the database functionality.',
      published: true,
      authorId: user.id,
    },
  })

  console.log('Database seeded successfully!')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })

