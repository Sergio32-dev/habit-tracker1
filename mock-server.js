// mock-server.js
const express = require('express');
const app = express();
const cors = require('cors');

app.use(cors());
app.use(express.json());

app.get('/api/admin/users', (req, res) => {
  res.json({
    success: true,
    users: [
      {
        id: 1,
        username: 'admin',
        email: 'admin@example.com',
        role: 'admin',
        habitsCount: 5,
        activeSubscriptions: 1,
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString()
      }
    ]
  });
});

app.listen(3001, () => {
  console.log('✅ Mock server running at http://localhost:3001');
});