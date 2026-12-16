import assert from 'node:assert/strict';
import {safeReturnTo} from './return-to';
assert.equal(safeReturnTo('/me/seller'),'/me/seller');
assert.equal(safeReturnTo('/cart?from=login'),'/cart?from=login');
for(const value of [null,'','https://evil.test','//evil.test','/\\evil.test','/%2f%2fevil.test','/%5cevil.test','/me\nX'])assert.equal(safeReturnTo(value),'/me');
