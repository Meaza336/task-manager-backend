// seed.js - SIMPLE WORKING VERSION
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  try {
    // Create a test user
    const testUser = await prisma.user.upsert({
      where: { email: 'test@example.com' },
      update: {},
      create: {
        email: 'test@example.com',
        name: 'Test User',
        password: await bcrypt.hash('password123', 12),
      },
    });

    console.log('✅ Test user created:', testUser.email);

    // Create some sample tasks
    const sampleTasks = [
      {
        title: 'Plan project structure',
        description: 'Design the database schema and API endpoints',
        status: 'DONE',
        priority: 'HIGH',
        createdById: testUser.id,
      },
      {
        title: 'Implement authentication',
        description: 'Add user login and JWT tokens',
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        createdById: testUser.id,
      },
      {
        title: 'Create frontend components',
        description: 'Build React components for task management',
        status: 'TODO',
        priority: 'MEDIUM',
        createdById: testUser.id,
      },
    ];

    for (const taskData of sampleTasks) {
      const task = await prisma.task.create({
        data: taskData,
      });
      console.log(`✅ Task created: ${task.title}`);
    }

    console.log('🎉 Database seeded successfully!');
  } catch (error) {
    console.error('❌ Error during seeding:', error);
  }
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });