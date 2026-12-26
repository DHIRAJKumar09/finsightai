import { test, expect } from '@playwright/test';
import { environment } from '../../config/environment';

test.describe('API Health Checks @smoke', () => {

  test('Verify Spring Boot service health', async ({ request }) => {
    const response = await request.get(
      `${environment.coreApiUrl}/actuator/health`
    );

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body.status).toBe('UP');
  });

  test('Verify FastAPI service health', async ({ request }) => {
    const response = await request.get(
      `${environment.aiApiUrl}/api/v1/health`
    );

    expect(response.status()).toBe(200);

    expect(response.headers()['content-type'])
      .toContain('application/json');
  });

});