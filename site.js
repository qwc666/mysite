(() => {
  const search = document.querySelector("[data-search]");
  const album = document.querySelector("[data-album]");
  const items = [...document.querySelectorAll("[data-filter-item]")];
  const groups = [...document.querySelectorAll("[data-filter-group]")];
  const status = document.querySelector("[data-filter-status]");
  const empty = document.querySelector("[data-empty]");
  const normalize = value => value.toLocaleLowerCase("pl").normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "").replace(/ł/g, "l").trim();

  function filterItems() {
    const query = normalize(search?.value || "");
    const selected = album?.value || "";
    let visible = 0;
    items.forEach(item => {
      const group = item.closest("[data-filter-group]");
      const itemText = normalize(item.textContent + " " + (item.hostname || ""));
      const matches = (!selected || group?.dataset.filterGroup === selected)
        && (!query || itemText.includes(query)
          || normalize(group?.querySelector("h2")?.textContent || "").includes(query));
      item.hidden = !matches;
      if (matches) visible++;
    });
    groups.forEach(group => {
      group.hidden = !group.querySelector("[data-filter-item]:not([hidden])");
    });
    if (status) status.textContent = "Widoczne pozycje: " + visible + " z " + items.length;
    if (empty) empty.hidden = visible !== 0;
  }

  search?.addEventListener("input", filterItems);
  album?.addEventListener("change", filterItems);
  if (search || album) filterItems();

  const toast = document.querySelector("[data-toast]");
  let toastTimer;
  function notify(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 2200);
  }

  async function copyValue(value) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(value);
        return true;
      } catch {
        // Continue with the selection-based copy option.
      }
    }
    const field = document.createElement("textarea");
    field.value = value;
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();
    let copied = false;
    try { copied = document.execCommand("copy"); } catch { copied = false; }
    field.remove();
    return copied;
  }

  document.addEventListener("click", async event => {
    const button = event.target.closest("[data-copy]");
    if (!button) return;
    const copied = await copyValue(button.dataset.copy);
    notify(copied ? "Skopiowano do schowka." : "Nie udało się skopiować.");
    button.focus();
  });
})();
