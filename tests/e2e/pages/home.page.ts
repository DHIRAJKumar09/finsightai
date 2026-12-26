import type { Page, Locator } from '@playwright/test';

export class HomePage {
  readonly page: Page;
  readonly applicationRoot: Locator;

  constructor(page: Page) {
    this.page = page;
    this.applicationRoot = page.locator('#root');
  }

  async navigate() {
    return await this.page.goto('/');
  }
}