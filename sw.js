/* DEMO LEGEND — superscript numbers in this file's comments map to these terms:
   ³⁵ promise chain — a chain of .then() callbacks that run in order once earlier asynchronous work finishes.
   ⁸² install event — a service worker lifecycle event fired when the worker is first installing.
   ⁸³ skipWaiting() — a service worker method that activates a new worker immediately instead of waiting for open tabs.
   ⁸⁴ event.waitUntil() — a service worker method that extends the event's lifetime until a promise finishes.
   ⁸⁵ Cache Storage API — the browser API (caches) that stores network responses for offline/controlled use.
   ⁸⁶ Promise.all() — a JavaScript method that waits for multiple promises to finish and returns all their results.
   ⁸⁷ clients.claim() — a service worker call that takes control of open pages immediately.
   ⁸⁸ clients.matchAll() — a service worker API that returns all controlled pages/windows.
   ⁸⁹ postMessage() — a JavaScript API that sends a message between a worker and a page.
   ⁹⁰ GET request — the HTTP method used to retrieve a resource without changing data.
   ⁹¹ respondWith() — a fetch event method that supplies the response the worker wants the browser to use.
   ⁹² cache option — the fetch() option that controls how HTTP caching is used for a request.
*/
self.addEventListener('install', function () {  // Registers a listener for the service worker's install event⁸².
  self.skipWaiting();  // Calls skipWaiting()⁸³, which forces this new worker to activate immediately without waiting for old tabs to close.
});  // Closes the install handler.

self.addEventListener('activate', function (event) {  // Registers a listener for the service worker's activate event.
  event.waitUntil(  // Keeps the worker alive via waitUntil()⁸⁴ until the cleanup promise chain³⁵ below finishes.
    caches.keys()  // Asks for all Cache Storage API⁸⁵ key names so they can be cleared.
      .then(function (keys) {  // Receives the list of cache key names in a promise callback.
        return Promise.all(keys.map(function (key) { return caches.delete(key); }));  // Deletes every cache in parallel via Promise.all()⁸⁶ and waits for all deletions.
      })  // Closes the cache-key callback.
      .then(function () { return self.clients.claim(); })  // Takes control of open pages using clients.claim()⁸⁷ once caches are cleared, so the new worker serves them.
      .then(function () {  // Runs another promise step after claiming clients.
        return self.clients.matchAll({ type: 'window' });  // Uses clients.matchAll()⁸⁸ to fetch all window clients currently open on the site.
      })  // Closes that promise callback.
      .then(function (list) {  // Receives the list of open window clients.
        list.forEach(function (client) { client.postMessage('nuked'); });  // Calls postMessage()⁸⁹ to post the message "nuked" to every open page so it can reload itself.
      })  // Closes the client-list callback.
  );  // Ends the waitUntil promise chain.
});  // Closes the activate handler.

self.addEventListener('fetch', function (event) {  // Registers a listener for fetch events so the worker can control network requests.
  if (event.request.method !== 'GET') return;  // Ignores any request that is not an HTTP GET⁹⁰ request.
  event.respondWith(  // Calls respondWith()⁹¹ to intercept the request and supplies a custom response promise.
    fetch(event.request, { cache: 'no-store' })  // Fetches the request straight from the network with cache: 'no-store'⁹² disabled.
  );  // Closes the respondWith call.
});  // Closes the fetch handler.
