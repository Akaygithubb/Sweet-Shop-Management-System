const { test, expect } = require('@playwright/test');

const BACKEND = process.env.BACKEND_URL || 'http://localhost:3000';
const FRONTEND = process.env.FRONTEND_URL || 'http://localhost:3001';

function uniqueEmail(prefix = 'admin') {
  return `${prefix}+${Date.now()}@example.com`;
}

test('admin can add and delete a sweet via UI', async ({ page }) => {
  // prepare admin via backend
  const adminEmail = uniqueEmail('admin');
  const adminPass = 'Password123!';

  await fetch(`${BACKEND}/api/auth/register`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: adminEmail, password: adminPass, role: 'ADMIN' }),
  });

  // login via UI
  await page.goto(`${FRONTEND}/login`);
  await page.fill('input[type="email"]', adminEmail);
  await page.fill('input[type="password"]', adminPass);
  await page.click('button:has-text("Login")');
  await page.waitForURL('**/dashboard');

  // navigate to admin
  await page.goto(`${FRONTEND}/admin`);

  const candyName = `E2E Test Candy ${Date.now()}`;
  // fill admin form
  await page.fill('input[placeholder="Name"]', candyName);
  await page.fill('input[placeholder="Category"]', 'E2E');
  await page.fill('input[placeholder="Price"]', '3');
  await page.fill('input[placeholder="Quantity"]', '5');
  await page.fill('input[placeholder="https://... (optional)"]', 'https://images.unsplash.com/photo-1542444459-db78f6b7d5f1');
  await page.click('button:has-text("Add Sweet")');

  // wait for admin list to update
  await page.waitForSelector('text=E2E Test Candy', { timeout: 5000 });

  // delete it by locating the specific row and clicking its Delete button
  const row = page.locator(`.admin-row:has-text("${candyName}")`).first();
  await row.locator('button:has-text("Delete")').click();
  // confirm it disappears
  await page.waitForSelector(`text=${candyName}`, { state: 'detached', timeout: 5000 });
});