/* =================================================================
   Wedding invitation — interactions
   1) Envelope open animation
   2) Scroll-reveal timeline (IntersectionObserver)
   3) Countdown timer (setInterval)
   ================================================================= */

document.addEventListener("DOMContentLoaded", () => {
  /* ===============================================================
     1) ENVELOPE OPEN ANIMATION
     ---------------------------------------------------------------
     The visual sequence is driven entirely by CSS once the
     `.is-open` class is present. JS only toggles that class and
     manages accessibility state. The choreography is:

       t = 0.00s  → flap begins rotateX(0 → 180deg) on its top hinge
       t = 0.35s  → flap z-index drops behind the shell (mid-swing)
       t = 0.55s  → letter starts its delayed translateY upward and
                    its z-index jumps to 6 so it rides over the front
       t ≈ 1.45s  → letter fully revealed above the envelope

     Those timings live in style.css (transition delays); the order
     is what makes it feel like a real envelope opening.
     =============================================================== */
  const envelope = document.getElementById("envelope");
  const hint = document.getElementById("heroHint");

  const openEnvelope = () => {
    if (envelope.classList.contains("is-open")) return; // open once
    envelope.classList.add("is-open");
    envelope.setAttribute("aria-expanded", "true");
    envelope.style.cursor = "default";
    if (hint) hint.classList.add("is-hidden");
  };

  envelope.addEventListener("click", openEnvelope);

  // Keyboard support: Enter or Space opens it too.
  envelope.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openEnvelope();
    }
  });

  /* ===============================================================
     2) SCROLL-REVEAL TIMELINE (IntersectionObserver)
     ---------------------------------------------------------------
     Each `.step` starts faded + nudged down (see CSS). The observer
     watches them; once a step is ~25% into the viewport it gets the
     `.visible` class, which animates it into place. We unobserve
     after the first reveal so it only plays once.
     =============================================================== */
  const steps = document.querySelectorAll(".step");

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            obs.unobserve(entry.target); // reveal only once
          }
        });
      },
      {
        threshold: 0.25,        // 25% visible triggers the reveal
        rootMargin: "0px 0px -40px 0px",
      }
    );

    steps.forEach((step) => observer.observe(step));
  } else {
    // Fallback for very old browsers: just show everything.
    steps.forEach((step) => step.classList.add("visible"));
  }

  /* ===============================================================
     3) COUNTDOWN TIMER (setInterval)
     ---------------------------------------------------------------
     Counts down to the wedding date. Update WEDDING_DATE to change
     the target. Numbers are zero-padded and updated every second.
     =============================================================== */
  const WEDDING_DATE = new Date("2026-09-15T13:00:00").getTime();

  const els = {
    days:  document.getElementById("cd-days"),
    hours: document.getElementById("cd-hours"),
    mins:  document.getElementById("cd-mins"),
    secs:  document.getElementById("cd-secs"),
  };

  const pad = (n) => String(n).padStart(2, "0");

  const updateCountdown = () => {
    const now = Date.now();
    let diff = WEDDING_DATE - now;

    // Once the date has passed, freeze at zeros.
    if (diff <= 0) {
      els.days.textContent = "00";
      els.hours.textContent = "00";
      els.mins.textContent = "00";
      els.secs.textContent = "00";
      clearInterval(timerId);
      return;
    }

    const SEC = 1000, MIN = SEC * 60, HOUR = MIN * 60, DAY = HOUR * 24;

    const days = Math.floor(diff / DAY);  diff -= days * DAY;
    const hours = Math.floor(diff / HOUR); diff -= hours * HOUR;
    const mins = Math.floor(diff / MIN);  diff -= mins * MIN;
    const secs = Math.floor(diff / SEC);

    els.days.textContent = pad(days);
    els.hours.textContent = pad(hours);
    els.mins.textContent = pad(mins);
    els.secs.textContent = pad(secs);
  };

  updateCountdown();                         // paint immediately
  const timerId = setInterval(updateCountdown, 1000);
});
