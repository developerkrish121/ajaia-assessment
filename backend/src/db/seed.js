import { closeDb, getDb } from './client.js';

const demoUsers = [
  { id: '00000000-0000-4000-8000-000000000001', name: 'Krishna Bansal', email: 'krishna@example.com' },
  { id: '00000000-0000-4000-8000-000000000002', name: 'Demo User', email: 'demo@example.com' },
];

async function seed() {
  const db = getDb();
  for (const user of demoUsers) {
    await db.query(
      `INSERT INTO users (id, name, email) VALUES ($1, $2, $3)
       ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name`,
      [user.id, user.name, user.email],
    );
  }
  console.log('Seeded demo users.');
}

seed().then(closeDb).catch(async (error) => {
  console.error(error.message);
  await closeDb();
  process.exitCode = 1;
});
