(() => {
  const dialog = document.querySelector("#mystery-dialog");
  if (typeof dialog.showModal !== "function") return;

  const clues = {
    archive: {
      title: "The house key",
      description: "A spare key for a home with no front door. The lights are the services, and the to-do list is a queue.",
      hint: "A house key is tucked beside the project that manages its own server."
    },
    signal: {
      title: "The missing frame",
      description: "The recording is shorter now. The good part was hiding in the middle all along.",
      hint: "Follow the signal beside the tool that turns a long recording into a short clip."
    },
    orbit: {
      title: "The unlisted orbit",
      description: "This little moon took a wrong turn out of Universe and came to rest at the bottom of the page.",
      hint: "Keep going until you reach the bottom. Something down there is still in orbit."
    }
  };

  const keys = Object.keys(clues);
  const storageKey = "aarish-portfolio-mysteries";
  const found = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(saved)) keys.filter(key => saved.includes(key)).forEach(key => found.add(key));
  } catch {
    // Discovery still works in this tab if storage is unavailable.
  }

  const title = dialog.querySelector("#mystery-title");
  const status = dialog.querySelector("#mystery-status");
  const description = dialog.querySelector("#mystery-description");
  const progress = dialog.querySelectorAll(".mystery-progress span");
  const hints = dialog.querySelector("#mystery-hints");
  const next = dialog.querySelector("#mystery-next");
  const markers = document.querySelectorAll("[data-mystery]");
  const count = document.querySelector("#journal-count");
  let view;

  function syncProgress() {
    count.textContent = found.size + "/" + keys.length;
    progress.forEach((segment, index) => {
      segment.classList.toggle("is-found", index < found.size);
    });
    markers.forEach(marker => {
      marker.classList.toggle("is-found", found.has(marker.dataset.mystery));
    });
  }

  function show(key) {
    const clue = clues[key];
    const complete = found.size === keys.length;
    view = key;
    dialog.dataset.scene = key;
    syncProgress();
    status.textContent = found.size + " of " + keys.length + " discoveries";
    title.textContent = clue?.title ?? (key === "finale" ? "You found the spare key" : "The mystery journal");
    description.textContent = clue?.description ?? (key === "finale"
      ? "A home, a moment, a little universe. Three things worth keeping close enough to run yourself."
      : "Three marks are hidden around the portfolio. Follow the hints and collect them to open the final note.");
    hints.hidden = key !== "journal";
    if (!hints.hidden) {
      hints.replaceChildren(...keys.map(clueKey => {
        const item = document.createElement("li");
        item.textContent = found.has(clueKey) ? "Found: " + clues[clueKey].title : clues[clueKey].hint;
        return item;
      }));
    }
    next.textContent = key === "finale" ? "Close journal" : complete ? "Open the final note" : key === "journal" ? "Keep exploring" : "View the journal";
    if (!dialog.open) dialog.showModal();
    else title.focus();
  }

  markers.forEach(marker => {
    marker.hidden = false;
    marker.addEventListener("click", () => {
      marker.focus({ preventScroll: true });
      const key = marker.dataset.mystery;
      if (clues[key] && !found.has(key)) {
        found.add(key);
        try {
          localStorage.setItem(storageKey, JSON.stringify([...found]));
        } catch {
          // Progress remains available until the page closes.
        }
      }
      show(key);
    });
  });
  next.addEventListener("click", () => {
    if (view === "finale") dialog.close();
    else if (found.size === keys.length) show("finale");
    else if (view === "journal") dialog.close();
    else show("journal");
  });
  syncProgress();
})();
