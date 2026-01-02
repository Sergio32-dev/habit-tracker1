import { Client } from 'pg';

export default async function handler(req, res) {
  // Настройте подключение к БД
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  });

  try {
    await client.connect();

    if (req.method === 'GET') {
      const result = await client.query(`
        SELECT 
          u.*,
          COALESCE(s.habits_count, 0) as habits_count,
          COALESCE(s.streak, 0) as streak,
          COALESCE(s.active_subscriptions, 0) as active_subscriptions
        FROM users u
        LEFT JOIN user_stats s ON u.id = s.user_id
        ORDER BY u.created_at DESC
      `);
      
      res.status(200).json(result.rows);
    } else if (req.method === 'POST') {
      // Обработка POST запросов
      const { userId, action } = req.body;
      
      if (action === 'complete-habit') {
        await client.query('BEGIN');
        await client.query(`
          UPDATE user_stats 
          SET 
            habits_count = habits_count + 1,
            streak = streak + 1,
            last_updated = NOW()
          WHERE user_id = $1
        `, [userId]);
        await client.query(`
          UPDATE users 
          SET last_login = NOW() 
          WHERE id = $1
        `, [userId]);
        await client.query('COMMIT');
        
        res.status(200).json({ success: true, message: 'Привычка выполнена!' });
      } else if (action === 'add-subscription') {
        await client.query(`
          UPDATE user_stats 
          SET 
            active_subscriptions = active_subscriptions + 1,
            last_updated = NOW()
          WHERE user_id = $1
        `, [userId]);
        
        res.status(200).json({ success: true, message: 'Подписка добавлена!' });
      } else {
        res.status(400).json({ error: 'Неизвестное действие' });
      }
    } else {
      res.setHeader('Allow', ['GET', 'POST']);
      res.status(405).end(`Method ${req.method} Not Allowed`);
    }
  } catch (error) {
    console.error('API Error:', error);
    res.status(500).json({ error: error.message });
  } finally {
    await client.end();
  }
}