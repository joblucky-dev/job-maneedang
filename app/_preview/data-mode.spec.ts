import assert from 'node:assert/strict';
import { resolveDataMode } from './data-mode';

assert.equal(resolveDataMode('demo'),'demo');
assert.equal(resolveDataMode('real'),'real');
assert.equal(resolveDataMode(undefined),'real');
assert.equal(resolveDataMode('preview'),'real');
console.log('Demo and real data modes are explicitly separated');
