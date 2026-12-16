/* Holdfast site settings: fill these two in, nothing else needs changing. */
var HOLDFAST = {
  // Web3Forms access key, created with info@holdfast.scot at https://web3forms.com
  formKey: "9a3d130c-7053-4e64-a8ee-5d5690335d83",
  // Google Calendar booking page link (Calendar > Appointment schedule > Share > link)
  bookingUrl: "https://calendar.google.com/calendar/appointments/schedules/AcZssZ2U7c1KKheBNZfdwdr6ZqzlAazTQbN6JRJAyG1pEVY9zGprrF4xQcpRJ3aVSYWmw9s4ZQKwHjlM"
};

(function () {
  var yr = document.getElementById("yr");
  if (yr) yr.textContent = new Date().getFullYear();

  // Booking calendar: only loads Google's calendar when the visitor asks for it.
  var cal = document.getElementById("cal"), btn = document.getElementById("cal-load"), link = document.getElementById("cal-link");
  var hasBooking = /^https:\/\//.test(HOLDFAST.bookingUrl);
  if (link) {
    if (hasBooking) link.href = HOLDFAST.bookingUrl; else link.href = "mailto:hello@holdfast.scot?subject=Book%20a%20call";
  }
  if (btn) btn.addEventListener("click", function () {
    if (!hasBooking) { window.location.href = "mailto:hello@holdfast.scot?subject=Book%20a%20call"; return; }
    var f = document.createElement("iframe");
    f.src = HOLDFAST.bookingUrl + (HOLDFAST.bookingUrl.indexOf("?") > -1 ? "&" : "?") + "gv=true";
    f.title = "Book a call with Holdfast";
    f.loading = "lazy";
    cal.innerHTML = "";
    cal.classList.add("loaded");
    cal.appendChild(f);
  });

  // Forms: sent by Web3Forms to info@holdfast.scot.
  var forms = document.querySelectorAll(".hf-form");
  Array.prototype.forEach.call(forms, function (form) {
    var key = document.createElement("input");
    key.type = "hidden"; key.name = "access_key"; key.value = HOLDFAST.formKey;
    form.appendChild(key);
    var subj = document.createElement("input");
    subj.type = "hidden"; subj.name = "subject"; subj.value = form.getAttribute("data-subject") || "Website form";
    form.appendChild(subj);
    var from = document.createElement("input");
    from.type = "hidden"; from.name = "from_name"; from.value = "holdfast.scot";
    form.appendChild(from);

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var msg = form.querySelector(".form-msg");
      msg.className = "form-msg";
      if (!form.checkValidity()) {
        msg.textContent = "Please fill in all the boxes so we can get back to you.";
        msg.classList.add("err");
        var bad = form.querySelector(":invalid"); if (bad) bad.focus();
        return;
      }
      var button = form.querySelector('button[type="submit"]');
      button.disabled = true;
      msg.textContent = "Sending...";
      fetch(form.action, { method: "POST", headers: { "Accept": "application/json" }, body: new FormData(form) })
        .then(function (r) { return r.json(); })
        .then(function (data) {
          if (!data.success) throw new Error(data.message || "failed");
          form.reset();
          msg.textContent = form.getAttribute("data-subject") === "New audit request"
            ? "Thanks. Your audit request is in, and we'll be in touch today."
            : "Thanks. We've got your message and will reply soon.";
          msg.classList.add("ok");
        })
        .catch(function () {
          msg.innerHTML = 'Sorry, that didn\'t send. Please email <a href="mailto:info@holdfast.scot">info@holdfast.scot</a>.';
          msg.classList.add("err");
        })
        .then(function () { button.disabled = false; });
    });
  });
})();
