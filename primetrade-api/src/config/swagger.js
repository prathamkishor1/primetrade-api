const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'PrimeTrade.ai REST API',
      version: '1.0.0',
      description: `
## Scalable REST API with Authentication & Role-Based Access

Built for **PrimeTrade.ai** — Backend Developer Intern Assignment.

### Features
- 🔐 JWT Authentication with refresh tokens
- 👥 Role-Based Access Control (user / admin)
- ✅ Full CRUD for Tasks
- 🛡️ Input validation & sanitization
- 📊 API versioning (v1)
- 🚀 Rate limiting & security headers

### Authentication
Use the \`/auth/login\` endpoint to get a JWT token, then click **Authorize** and paste it as \`Bearer <token>\`.
      `,
      contact: {
        name: 'PrimeTrade.ai Dev Team',
        url: 'https://primetrade.ai',
      },
    },
    servers: [
      { url: 'http://localhost:5000/api/v1', description: 'Local Development' },
      { url: 'https://api.primetrade.ai/v1', description: 'Production' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your JWT token (without Bearer prefix)',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            _id: { type: 'string', example: '64a7f3b2c1d2e3f4a5b6c7d8' },
            name: { type: 'string', example: 'John Doe' },
            email: { type: 'string', example: 'john@example.com' },
            role: { type: 'string', enum: ['user', 'admin'], example: 'user' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        Task: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            title: { type: 'string', example: 'Implement JWT auth' },
            description: { type: 'string', example: 'Set up JWT with refresh tokens' },
            status: { type: 'string', enum: ['todo', 'in_progress', 'done'], example: 'todo' },
            priority: { type: 'string', enum: ['low', 'medium', 'high'], example: 'high' },
            owner: { type: 'string', description: 'User ID' },
            dueDate: { type: 'string', format: 'date-time' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string' },
            errors: { type: 'array', items: { type: 'object' } },
          },
        },
        Success: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string' },
            data: { type: 'object' },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./src/routes/**/*.js', './src/controllers/**/*.js'],
};

module.exports = swaggerJsdoc(options);
