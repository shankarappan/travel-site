const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const port = process.env.FLIGHT_TRIAL_PORT || '3000';
if (!/^\d{1,5}$/.test(port)) throw Error('Expected a local port number');
const base = 'http://127.0.0.1:' + port;
async function setup(browser, scene) {
  const traveller = await browser.newPage();
  const ops = await browser.newPage();
  await traveller.goto(base + '/flights');
  await traveller.locator('[name=date]').fill('2030-06-12');
  await traveller.locator('[name=adults]').selectOption('2');
  await traveller.locator('summary').click();
  await traveller.locator('[name=scenario]').selectOption(scene);
  await traveller.getByRole('button', { name: 'Search flights' }).click();
  await traveller.getByRole('button', { name: 'Check current fare' }).click();
  await traveller.getByRole('button', { name: /Accept fare and pay/ }).click();
  await traveller.waitForURL(/id=/);
  await ops.goto(base + '/flights/operations');
  return { traveller, ops };
}
if (require.main === module)
  (async () => {
    const b = await chromium.launch({ channel: 'chrome' });
    try {
      const { traveller: p, ops } = await setup(b, 'servicing');
      p.setDefaultTimeout(8000);
      ops.setDefaultTimeout(8000);
      await p.getByRole('heading', { name: 'Order confirmed' }).waitFor();
      const link = new URL(p.url());
      const row = ops
        .locator('article')
        .filter({ has: ops.locator('a[href="' + link.pathname + link.search + '"]') });
      async function operator(label, title) {
        await ops.reload();
        await row.getByRole('button', { name: label }).click();
        await row.getByRole('button', { name: label }).waitFor({ state: 'detached' });
        await p.reload();
        await p.getByRole('heading', { name: title, exact: true }).waitFor();
        console.log(title);
      }
      async function traveller(label, title) {
        await p.getByRole('button', { name: label }).click();
        await p.getByRole('heading', { name: title, exact: true }).waitFor();
        console.log(title);
      }
      await operator(/Issue ticket/, 'Ticket issued');
      await operator(/Apply schedule change/, 'Schedule changed');
      await p.getByText('14:40', { exact: true }).waitFor();
      await traveller(/Acknowledge updated/, 'Schedule acknowledged');
      await traveller(/Request cancellation/, 'Cancellation requested');
      await operator('Accept cancellation', 'Cancellation accepted');
      await operator(/Initiate original-route/, 'Refund initiated');
      await operator('Process refund', 'Refund processed');
      await operator('Confirm settlement', 'Refund settled');
      const body = await p.locator('main').innerText();
      for (const evidence of ['NZD 258.00', 'NZD 45.00', 'NZD 213.00', 'MOCK-', 'RFD-'])
        if (!body.includes(evidence)) throw Error('Missing ' + evidence);
      await ops.reload();
      if (await row.count()) throw Error('Settled case remains queued');
      console.log('Refund evidence and terminal queue verified');
    } finally {
      await b.close();
    }
  })().catch((e) => {
    console.error(e);
    process.exitCode = 1;
  });
