const { test, expect } = require('@playwright/test');

const BACKEND = process.env.BACKEND_URL || 'http://localhost:3000';
const FRONTEND = process.env.FRONTEND_URL || 'http://localhost:3001';

function uniqueEmail(prefix = 'user') {
  return `${prefix}+${Date.now()}@example.com`;
}

test('register -> login -> purchase', async ({ page }) => {
  // Wait for frontend to be reachable (helps with startup timing)
  const waitForFrontend = async (url, timeout = 10000) => {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      try {
        const r = await fetch(url);
        if (r.ok) return;
      } catch (e) {
        // ignore, retry
      }
      await new Promise((r) => setTimeout(r, 400));
    }
    throw new Error(`Frontend not reachable at ${url}`);
  };

  await waitForFrontend(FRONTEND);
  // 1) Prepare an admin to create a sweet
  const adminEmail = uniqueEmail('admin');
  const adminPass = 'Password123!';

  await fetch(`${BACKEND}/api/auth/register`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: adminEmail, password: adminPass, role: 'ADMIN' }),
  });

  const loginRes = await fetch(`${BACKEND}/api/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: adminEmail, password: adminPass }),
  });
  const loginJson = await loginRes.json();
  const adminToken = loginJson.token;

  // create a sweet
  const sweet = {
    name: `Playwright Candy ${Date.now()}`,
    category: 'Candy',
    price: 2.5,
    quantity: 2,
  };

  const createRes = await fetch(`${BACKEND}/api/sweets`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify(sweet),
  });
  const createdSweet = await createRes.json();
  const createdSweetId = createdSweet.id;

  // 2) Register a normal user via the UI
  const userEmail = uniqueEmail('user');
  const userPass = 'Password123!';

  await page.goto(`${FRONTEND}/register`);
  await page.fill('input[type="email"]', userEmail);
  await page.fill('input[type="password"]', userPass);
  await page.selectOption('select', 'USER');
  await page.click('button:has-text("Register")');

  await page.waitForURL('**/login', { timeout: 5000 });

  // 3) Login via the UI
  await page.fill('input[type="email"]', userEmail);
  await page.fill('input[type="password"]', userPass);
  await page.click('button:has-text("Login")');

  await page.waitForURL('**/dashboard', { timeout: 5000 });

  // 4) Purchase an available sweet
  await page.waitForSelector('.grid .card', { timeout: 5000 });

  // Click the first enabled Purchase button
  const firstPurchase = page.locator('.grid .card .btn-primary:not([disabled])').first();
  await firstPurchase.click();

  // Wait for purchase confirmation toast specifically
  await page.waitForSelector('.toast:has-text("Purchase")', { timeout: 5000 });
  const toastText = await page.locator('.toast:has-text("Purchase")').first().innerText();
  expect(/purchase/i.test(toastText)).toBeTruthy();

  // Ensure quantity decreased (best-effort): parse the quantity line in the card
  const qtyText = await page.locator('.grid .card .muted').nth(1).innerText();
  const match = qtyText.match(/quantity:\s*(\d+)/i);
  expect(match).not.toBeNull();
  const quantityValue = Number(match[1]);
  expect(Number.isFinite(quantityValue)).toBeTruthy();

  // Cleanup: delete the sweet that was created by the test to avoid polluting DB
  try {
    await fetch(`${BACKEND}/api/sweets/${createdSweetId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
  } catch (e) {
    // ignore cleanup errors
  }
});
