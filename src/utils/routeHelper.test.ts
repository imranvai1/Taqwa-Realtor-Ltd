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
    location: { pathname: '/taqwa-realtor-homes/buy' },
  } as unknown as Window & typeof globalThis;
  assert.equal(detectBasePath(), '/taqwa-realtor-homes');

  // Case 3: Root home
  global.window = {
    location: { pathname: '/' },
  } as unknown as Window & typeof globalThis;
  assert.equal(detectBasePath(), '');

  global.window = originalWindow;
});
