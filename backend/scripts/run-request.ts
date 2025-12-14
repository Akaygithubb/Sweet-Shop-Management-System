import request from 'supertest';
import app from '../src/app';

async function main() {
  const res = await request(app)
    .post('/api/auth/register')
    .send({ email: 'test+script@example.com', password: '123456', role: 'USER' });

  console.log('status', res.status);
  console.log('body', res.body);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
