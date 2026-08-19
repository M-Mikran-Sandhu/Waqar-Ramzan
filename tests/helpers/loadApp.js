import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

/* app.js is a UMD module so the browser can load it over file://; requiring it
   here exercises exactly the file the page ships. */
export function loadApp() {
  const modulePath = require.resolve('../../assets/js/app.js');
  delete require.cache[modulePath];
  return require(modulePath);
}
