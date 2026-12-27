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
