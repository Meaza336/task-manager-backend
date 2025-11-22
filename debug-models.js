// debug-models.js
const { PrismaClient } = require('@prisma/client');

console.log('🔍 Debugging Prisma Client...');

const prisma = new PrismaClient();

// List ALL properties on the prisma instance
console.log('All properties on prisma:');
Object.keys(prisma).forEach(key => {
  console.log(`  - ${key}: ${typeof prisma[key]}`);
});

// Check specific models
console.log('\n🔍 Checking specific models:');
console.log('prisma.user:', prisma.user);
console.log('prisma.task:', prisma.task);

// Test connection
async function test() {
  try {
    console.log('\n🧪 Testing database connection...');
    const result = await prisma.$queryRaw`SELECT 1 as test`;
    console.log('✅ Database connection successful');
    
    // Check if tables exist in database
    const tables = await prisma.$queryRaw`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `;
    console.log('📊 Tables in database:', tables);
    
  } catch (error) {
    console.log('❌ Database error:', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

test();