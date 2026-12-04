import test from 'node:test';
import assert from 'node:assert/strict';
import { detectBasePath } from './routeHelper';

test('detectBasePath detects repository subpaths and ignores root routes', () => {
  const originalWindow = global.window;

  // Case 1: Root route
  global.window = {
    location: { pathname: '/buy' },
  } as unknown as Window & typeof globalThis;
  assert.equal(detectBasePath(), '');

  // Case 2: GitHub Pages repo subfolder
  global.window = {
    location: { pathname: '/Taqwa-Realtor-Ltd/buy' },
  } as unknown as Window & typeof globalThis;
  assert.equal(detectBasePath(), '/Taqwa-Realtor-Ltd');

  // Case 3: GitHub Pages repo with /docs/ folder
  global.window = {
    location: { pathname: '/Taqwa-Realtor-Ltd/docs/buy' },
  } as unknown as Window & typeof globalThis;
  assert.equal(detectBasePath(), '/Taqwa-Realtor-Ltd/docs');

  // Case 4: Root home
  global.window = {
    location: { pathname: '/' },
  } as unknown as Window & typeof globalThis;
  assert.equal(detectBasePath(), '');

  global.window = originalWindow;
});
