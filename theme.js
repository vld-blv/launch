/* Loaded before the stylesheet so a saved theme is applied before rendering. */
(function () {
  var storageKey = "launch-cases:theme";
  var meta = document.querySelector('meta[name="color-scheme"]');
  var preference = null;
  var button = null;

  function valid(value) {
    return value === "light" || value === "dark" ? value : null;
  }

  function renderedTheme() {
    return preference || "dark";
  }

  function updateButton() {
    if (!button) return;
    var next = renderedTheme() === "dark" ? "light" : "dark";
    button.dataset.next = next;
    button.setAttribute(
      "aria-label",
      next === "dark" ? "Включить тёмную тему" : "Включить светлую тему",
    );
  }

  function apply(value) {
    preference = valid(value);
    meta.content = preference || "dark";
    updateButton();
  }

  try {
    preference = valid(localStorage.getItem(storageKey));
  } catch (error) {
    // Theme switching still works when storage is unavailable.
  }
  apply(preference);

  document.addEventListener(
    "DOMContentLoaded",
    function () {
      button = document.getElementById("theme-toggle");
      if (!button) return;
      updateButton();
      button.hidden = false;
      button.addEventListener("click", function () {
        var target = renderedTheme() === "dark" ? "light" : "dark";
        apply(target);
        try {
          localStorage.setItem(storageKey, preference);
        } catch (error) {
          // Keep the selected theme in memory for this page.
        }
      });
    },
    { once: true },
  );

  window.addEventListener("storage", function (event) {
    if (event.key === storageKey) apply(event.newValue);
    else if (event.key === null) apply(null);
  });
})();
