import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:4173';
const scenarios = [
  {
    locale: 'es',
    landingPath: '/',
    inquiryPath: '/propiedades/',
    interestLabel: 'Me interesa',
    selectedLabel: 'Propiedad Seleccionada',
  },
  {
    locale: 'en',
    landingPath: '/en',
    inquiryPath: '/en/properties/',
    interestLabel: 'I am interested',
    selectedLabel: 'Selected Property',
  },
];

const browser = await chromium.launch({ headless: true });
try {
  for (const scenario of scenarios) {
    const page = await browser.newPage();
    let formPostCount = 0;
    await page.route('https://formsubmit.co/**', async (route) => {
      if (route.request().method() === 'POST') {
        formPostCount += 1;
      }
      await route.abort();
    });

    await page.goto(new URL(scenario.landingPath, baseUrl).toString(), { waitUntil: 'networkidle' });
    const detailHref = await page.locator(`a[href^="${scenario.locale === 'en' ? '/en/properties/' : '/propiedades/'}prop-"]`).first().getAttribute('href');
    assert.ok(detailHref, `${scenario.locale}: the landing page must expose a property detail link`);
    const propertyId = detailHref.split('/').filter(Boolean).at(-1);
    assert.ok(propertyId, `${scenario.locale}: property ID could not be read from the detail link`);

    await page.locator('button').filter({ hasText: scenario.interestLabel }).first().click();
    await page.waitForURL((url) => url.pathname === scenario.inquiryPath);

    const inquiryUrl = new URL(page.url());
    assert.equal(inquiryUrl.pathname, scenario.inquiryPath, `${scenario.locale}: wrong inquiry route`);
    assert.equal(inquiryUrl.searchParams.get('propiedad'), propertyId, `${scenario.locale}: selected property was not preserved`);
    assert.equal(inquiryUrl.searchParams.get('origen'), 'landing', `${scenario.locale}: inquiry origin was not preserved`);
    assert.equal(inquiryUrl.hash, '#contacto', `${scenario.locale}: inquiry form anchor was not preserved`);
    await page.getByText(new RegExp(scenario.selectedLabel, 'i')).waitFor({ state: 'visible', timeout: 15000 });
    assert.equal(await page.locator('[data-testid="property-inquiry-page"]').count(), 1, `${scenario.locale}: full-page inquiry marker is missing`);
    assert.equal(await page.locator('[data-testid="property-inquiry-page"] form').count(), 1, `${scenario.locale}: inquiry form is not rendered in the full-page route`);
    assert.ok(await page.getByText(new RegExp(scenario.selectedLabel, 'i')).count() > 0, `${scenario.locale}: selected property panel is missing`);
    assert.equal(await page.locator('input[name="propiedad_id"]').inputValue(), propertyId, `${scenario.locale}: hidden property ID is incorrect`);
    assert.equal(formPostCount, 0, `${scenario.locale}: verification must not submit the form`);

    await page.close();
  }
} finally {
  await browser.close();
}

console.log('Inquiry flow verification passed for ES and EN.');
