"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// src/server.ts - UPDATED IMPORT ORDER
const dotenv_1 = __importDefault(require("dotenv"));
// Load environment variables FIRST
dotenv_1.default.config();
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const client_1 = require("@prisma/client");
console.log('🔧 Environment check:');
console.log('DATABASE_URL exists:', !!process.env.DATABASE_URL);
console.log('PORT:', process.env.PORT);
const app = (0, express_1.default)();
const prisma = new client_1.PrismaClient();
const PORT = process.env.PORT || 5000;
// ... rest of your code stays the same
// Middleware
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Health check route
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        message: 'Task Manager API is running!',
        timestamp: new Date().toISOString()
    });
});
// Get all tasks
app.get('/api/tasks', async (req, res) => {
    try {
        console.log('Fetching tasks...');
        const tasks = await prisma.task.findMany({
            include: {
                assignedTo: {
                    select: { id: true, name: true, email: true }
                },
                createdBy: {
                    select: { id: true, name: true, email: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });
        console.log(`Found ${tasks.length} tasks`);
        res.json({
            success: true,
            data: tasks,
            count: tasks.length
        });
    }
    catch (error) {
        console.error('Error fetching tasks:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch tasks'
        });
    }
});
// Create a new task
app.post('/api/tasks', async (req, res) => {
    try {
        const { title, description, status, priority, dueDate, assignedToId } = req.body;
        // Get the first user from database to use as creator
        const firstUser = await prisma.user.findFirst();
        if (!firstUser) {
            return res.status(400).json({
                success: false,
                error: 'No users found in database'
            });
        }
        const task = await prisma.task.create({
            data: {
                title,
                description,
                status: status || 'TODO',
                priority: priority || 'MEDIUM',
                dueDate: dueDate ? new Date(dueDate) : null,
                assignedToId,
                createdById: firstUser.id,
                attachments: []
            },
            include: {
                assignedTo: {
                    select: { id: true, name: true, email: true }
                },
                createdBy: {
                    select: { id: true, name: true, email: true }
                }
            }
        });
        res.status(201).json({
            success: true,
            data: task,
            message: 'Task created successfully'
        });
    }
    catch (error) {
        console.error('Error creating task:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to create task'
        });
    }
});
// Test database connection
app.get('/api/test-db', async (req, res) => {
    try {
        // Try to query the database
        const userCount = await prisma.user.count();
        const taskCount = await prisma.task.count();
        res.json({
            success: true,
            message: 'Database connection successful!',
            counts: {
                users: userCount,
                tasks: taskCount
            }
        });
    }
    catch (error) {
        console.error('Database connection failed:', error);
        res.status(500).json({
            success: false,
            error: 'Database connection failed',
            details: error instanceof Error ? error.message : 'Unknown error'
        });
    }
});
// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server is running on http://localhost:${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
    console.log(`📝 Tasks API: http://localhost:${PORT}/api/tasks`);
    console.log(`🗄️  Database test: http://localhost:${PORT}/api/test-db`);
});
// Graceful shutdown
process.on('SIGINT', async () => {
    await prisma.$disconnect();
    console.log('Database disconnected');
    process.exit(0);
});
