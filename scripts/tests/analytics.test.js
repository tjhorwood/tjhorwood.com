import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { getUmamiScriptProps } from '../../src/lib/analytics.js';

const production = {
  environment: 'production',
  hostname: 'tjhorwood.com',
  websiteId: 'd5f789cd-485f-4386-9d70-0dacaf13d374',
};

test('production uses the public tracker and collector with native SPA tracking', () => {
  assert.deepEqual(getUmamiScriptProps(production), {
    'data-do-not-track': 'true',
    'data-domains': 'tjhorwood.com,www.tjhorwood.com',
    'data-host-url': 'https://analytics.tjhorwood.com',
    'data-website-id': production.websiteId,
    defer: true,
    id: 'umami-analytics',
    src: 'https://analytics.tjhorwood.com/script.js',
    strategy: 'afterInteractive',
  });
  assert.ok(
    getUmamiScriptProps({ ...production, hostname: 'www.tjhorwood.com' }),
  );
});

for (const environment of ['development', 'test', undefined]) {
  test(`does not load analytics in ${environment}`, () => {
    assert.equal(getUmamiScriptProps({ ...production, environment }), null);
  });
}

for (const websiteId of ['', '  ', undefined]) {
  test(`missing website ID disables the tracker (${JSON.stringify(websiteId)})`, () => {
    assert.equal(getUmamiScriptProps({ ...production, websiteId }), null);
  });
}

for (const hostname of [
  'localhost',
  '127.0.0.1',
  '::1',
  '[::1]',
  'preview.tjhorwood.com',
  'tjhorwood.com.example.com',
]) {
  test(`does not load tracker on ${hostname}, even in a production build`, () => {
    assert.equal(getUmamiScriptProps({ ...production, hostname }), null);
  });
}

for (const key of ['doNotTrack', 'msDoNotTrack']) {
  for (const value of ['1', 1, 'yes']) {
    test(`honors navigator.${key}=${value}`, () => {
      assert.equal(
        getUmamiScriptProps({ ...production, navigator: { [key]: value } }),
        null,
      );
    });
  }
}

for (const doNotTrack of ['1', 1, 'yes']) {
  test(`honors window.doNotTrack=${doNotTrack}`, () => {
    assert.equal(getUmamiScriptProps({ ...production, doNotTrack }), null);
  });
}

test('honors Global Privacy Control before requesting the script', () => {
  assert.equal(
    getUmamiScriptProps({
      ...production,
      navigator: { globalPrivacyControl: true },
    }),
    null,
  );
});

test('non-opt-out browser values permit tracking', () => {
  assert.ok(
    getUmamiScriptProps({
      ...production,
      doNotTrack: '0',
      navigator: { doNotTrack: 'unspecified', globalPrivacyControl: false },
    }),
  );
});

test('frontend layout mounts Umami once and no longer contains Matomo', async () => {
  const layout = await readFile(
    new URL('../../src/app/(frontend)/layout.jsx', import.meta.url),
    'utf8',
  );
  assert.equal(layout.match(/<UmamiAnalytics\s*\/>/g)?.length, 1);
  assert.doesNotMatch(layout, /matomo|_paq|trackPageView/i);
});
