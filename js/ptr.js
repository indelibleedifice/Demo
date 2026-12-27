/* DEMO LEGEND — superscript numbers in this file's comments map to these terms:
   ³³ IIFE — an immediately-invoked function expression: a function that runs as soon as it is defined.
   ³⁷ CSS custom property — a reusable variable declared in CSS with --name and read later with var().
   ⁶⁹ global scope — the outer JavaScript scope where variables are visible to every script running on the page.
   ⁷⁰ DOM element — one object in the Document Object Model tree that represents an HTML tag.
   ⁷¹ id attribute — a unique name assigned to one HTML element so scripts can find it.
   ⁷² touchstart event — a browser event fired when a finger first touches the screen.
   ⁷³ TouchList — the list of all fingers currently touching the screen in a touch event.
   ⁷⁴ clientY — the vertical position of a pointer/touch relative to the top of the viewport.
   ⁷⁵ passive listener — a listener option telling the browser the handler will not block scrolling, allowing faster scrolling.
   ⁷⁶ preventDefault() — a JavaScript method that cancels the browser's default action for an event.
   ⁷⁷ toFixed() — a JavaScript number method that formats a number with a fixed number of decimal places.
   ⁷⁸ classList — the JavaScript API used to add or remove CSS classes on an element.
   ⁷⁹ function — a named block of JavaScript code that can be called repeatedly.
   ⁸⁰ setTimeout() — a JavaScript timer function that runs a callback after a number of milliseconds.
   ⁸¹ location.reload() — a browser API call that reloads the current page from the server/cache.
*/
(function () {  // Starts an immediately-invoked function³³ so the gesture code stays out of the global scope⁶⁹.
  var ptr = document.getElementById('ptr');  // Finds the pull indicator DOM element⁷⁰ by its id⁷¹ so the script can move it.
  if (!ptr) return;  // Exits early if the indicator element is missing.
  var startY = 0, pulling = false, dist = 0, busy = false;  // Declares the gesture state: start touch Y, pulling flag, pull distance, and busy lock.
  var LIMIT = 110;  // Sets the pull distance needed to trigger a reload to 110 pixels.

  document.addEventListener('touchstart', function (e) {  // Listens for a finger touching the screen (touchstart event)⁷².
    if (busy || e.touches.length !== 1 || window.scrollY > 0) return;  // Ignores the touch if busy, not exactly one finger (e.touches list)⁷³, or the page is scrolled down.
    startY = e.touches[0].clientY;  // Records where the single finger started vertically using clientY⁷⁴.
    pulling = true;  // Marks that a pull gesture has begun.
    dist = 0;  // Resets the tracked pull distance to zero.
  }, { passive: true });  // Registers the touchstart listener as passive⁷⁵ so scrolling stays smooth.

  document.addEventListener('touchmove', function (e) {  // Listens for finger movement during the touch.
    if (!pulling || busy || e.touches.length !== 1) return;  // Stops if not pulling, already busy, or the touch is no longer single-fingered.
    var dy = e.touches[0].clientY - startY;  // Calculates how far the finger has moved down since touchstart.
    if (dy <= 0) {  // Checks whether the movement is downward (positive).
      dist = 0;  // Resets the distance when the finger moves up.
      ptr.style.setProperty('--p', '0');  // Resets the --p custom property to zero so the ring hides its progress.
      return;  // Stops handling this move event after the reset.
    }  // Closes the upward-movement branch.
    if (e.cancelable) e.preventDefault();  // preventDefault()⁷⁶ prevents the browser's native pull-to-refresh when possible.
    dist = Math.min(LIMIT * 1.25, dy * 0.55);  // Converts finger distance to displayed pull distance, capped at 125% of the limit.
    var p = Math.min(1, dist / LIMIT);  // Normalizes the pull to a 0–1 progress value.
    ptr.style.setProperty('--p', p.toFixed(3));  // Writes progress into the CSS --p custom property³⁷, rounded to 3 decimals via toFixed()⁷⁷.
    ptr.classList.add('visible');  // Adds the .visible class⁷⁸ so CSS reveals the ring.
    ptr.style.transform = 'translate(-50%, ' + (dist - 44).toFixed(1) + 'px) rotate(' + (p * 200).toFixed(0) + 'deg)';  // Moves the ring down with the pull and rotates it by up to 200 degrees.
  }, { passive: false });  // Registers the move listener as non-passive because it calls preventDefault.

  function release() {  // Starts the release handler function⁷⁹ shared by touchend and touchcancel.
    if (!pulling) return;  // Returns early if no pull gesture is active.
    pulling = false;  // Clears the pulling flag.
    var p = dist / LIMIT;  // Computes the final 0–1 progress from the distance pulled.
    if (p >= 1) {  // Checks whether the pull reached the full 100% trigger threshold.
      busy = true;  // Locks further gestures while the reload is pending.
      ptr.classList.add('spin');  // Adds the .spin class so the ring starts spinning.
      ptr.style.transform = 'translate(-50%, 46px)';  // Locks the ring at its fully pulled-down position.
      setTimeout(function () { location.reload(); }, 420);  // Reloads the page⁸¹ after 420ms via setTimeout⁸⁰ so the spin is visible.
    } else {  // Starts the else branch for an incomplete pull.
      ptr.classList.remove('visible');  // Hides the indicator by removing .visible.
      ptr.style.transform = 'translate(-50%, -44px) rotate(0deg)';  // Snaps the ring back to its off-screen resting transform.
      dist = 0;  // Resets the stored pull distance.
    }  // Closes the incomplete-pull branch.
  }  // Closes the release function.

  document.addEventListener('touchend', release, { passive: true });  // Calls release when the finger lifts.
  document.addEventListener('touchcancel', release, { passive: true });  // Calls release when the touch is cancelled by the system.
})();  // Immediately invokes the outer function to run the script.
