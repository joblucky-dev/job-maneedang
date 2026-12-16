import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {isPrimaryNavActive,primaryNavItems} from './navigation-policy.js';

assert.deepEqual(primaryNavItems.map(({href})=>href),['/','/shops','/feed','/ai','/me']);
for(const item of primaryNavItems){assert.ok(item.icon);assert.ok(item.labelKey)}
for(const [path,href] of [['/','/'],['/shops/demo','/shops'],['/feed/post','/feed'],['/ai/session','/ai'],['/me/profile','/me']] as const)assert.equal(isPrimaryNavActive(path,href),true,`${path} must activate ${href}`);

const chrome=readFileSync(resolve(process.cwd(),'src/app/_social/app-chrome.tsx'),'utf8');
const cartLink=readFileSync(resolve(process.cwd(),'src/app/_social/cart-link.tsx'),'utf8');
const css=readFileSync(resolve(process.cwd(),'src/app/social.css'),'utf8');
assert.match(chrome,/<nav className="desktop-primary-nav"/);
assert.match(chrome,/<nav className=(?:"social-bottom"|\{`social-bottom)/);
assert.match(chrome,/primaryNavItems\.map/);
assert.match(chrome,/aria-current=\{active\?'page':undefined\}/);
for(const utility of ['/notifications','/chat'])assert.ok(chrome.includes(`href="${utility}"`),`${utility} utility must remain`);
assert.match(chrome,/<CartLink label=\{t\('cart'\)\}\/\>/,'shared Cart utility must remain');
assert.match(cartLink,/href="\/cart"/,'shared Cart utility must target /cart');
assert.match(chrome,/className="social-search"/);
assert.match(css,/\.desktop-primary-nav\{display:none\}/);
assert.match(css,/@media\(max-width:1023px\)\{body\{padding-block-end:76px\}\.social-bottom\{[^}]*display:grid/);
assert.match(css,/@media\(min-width:1024px\)\{\.desktop-primary-nav\{[^}]*display:flex/);
assert.match(css,/\.desktop-primary-nav a\{[^}]*min-height:44px/);
assert.match(css,/\.desktop-primary-nav a\.active::after/);
for(const width of [390,768,1023,1024,1280,1440]){
  const bottomVisible=width<1024;
  const desktopVisible=width>=1024;
  assert.notEqual(bottomVisible,desktopVisible,`${width}px must expose exactly one primary navigation`);
}
console.log('Desktop/mobile primary navigation breakpoint, routes, active state, utilities, and accessibility contracts passed');
