import { test, expect, APIRequestContext } from '@playwright/test';

const API = 'https://api.realworld.show/api';
const PASSWORD = 'Passw0rd!123';

test.use({ baseURL: 'https://vue-vuex-realworld.netlify.app' });

async function registerUser(
  request: APIRequestContext
): Promise<{ token: string; email: string; username: string }> {
  const id = Date.now() + Math.floor(Math.random() * 1000);
  const email = `qa${id}@example.com`;
  const username = `qa${id}`;
  const res = await request.post(`${API}/users`, {
    data: { user: { username, email, password: PASSWORD } },
  });
  expect(res.ok()).toBeTruthy();
  return { token: (await res.json()).user.token, email, username };
}

async function createArticle(request: APIRequestContext, token: string, title: string): Promise<string> {
  const res = await request.post(`${API}/articles`, {
    headers: { Authorization: `Token ${token}` },
    data: { article: { title, description: 'API created', body: 'Body created through the API', tagList: ['qa'] } },
  });
  expect(res.ok()).toBeTruthy();
  const slug = (await res.json()).article.slug;

  // new articles are only readable with the author's token on this server
  await expect
    .poll(
      async () =>
        (await request.get(`${API}/articles/${slug}`, {
          headers: { Authorization: `Token ${token}` },
        })).status(),
      { timeout: 15000, intervals: [500, 1000, 2000] }
    )
    .toBe(200);

  return slug;
}

test.describe('API + UI hybrid', () => {
  let token: string;
  let email: string;
  let username: string;
  let slug: string;
  let title: string;

  test.beforeEach(async ({ request }) => {
    title = `Hybrid test ${Date.now()} ${Math.floor(Math.random() * 1000)}`;
    const user = await registerUser(request);
    token = user.token;
    email = user.email;
    username = user.username;
    slug = await createArticle(request, token, title);
  });

  // clean up so the public demo backend is not filled with test data
  test.afterEach(async ({ request }) => {
    await request.delete(`${API}/articles/${slug}`, {
      headers: { Authorization: `Token ${token}` },
    });
  });

    test('article created through the API is shown in the UI', { tag: '@regression' }, async ({ page }) => {
    // this host only serves the home page directly, so navigate by clicking
    await page.goto('/');
    await page.getByRole('link', { name: 'Sign in' }).click();
    await page.getByPlaceholder('Email').fill(email);
    await page.getByPlaceholder('Password').fill(PASSWORD);
    await page.getByRole('button', { name: 'Sign in' }).click();

    await page.getByRole('link', { name: username }).first().click();

    // the article created through the API should be listed in the UI
    await expect(page.getByRole('heading', { name: title })).toBeVisible();
  });

  test('API returns the article that was created', { tag: '@regression' }, async ({ request }) => {
    const res = await request.get(`${API}/articles/${slug}`, {
      headers: { Authorization: `Token ${token}` },
    });
    expect(res.status()).toBe(200);
    const article = (await res.json()).article;
    expect(article.title).toBe(title);
    expect(article.tagList).toContain('qa');
  });
});