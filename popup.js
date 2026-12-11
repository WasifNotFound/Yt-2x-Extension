const holdKey = document.getElementById("holdKey");
const toggleKey = document.getElementById("toggleKey");
const forwardKey = document.getElementById("forwardKey");
const backwardKey = document.getElementById("backwardKey");
const saveBtn = document.getElementById("save");
const resetBtn = document.getElementById("reset");
const themeToggle = document.getElementById("themeToggle");
const tutorial = document.getElementById("tutorial");
const closeTutorial = document.getElementById("closeTutorial");
const presetButtons = document.querySelectorAll(".preset");

const defaultSettings = {
  speed: 2,
  holdKey: "Shift",
  toggleKey: "Control",
  forwardKey: "a",
  backwardKey: "b",
  theme: "inferno",
  tutorialShown: false
};

// Load settings
chrome.storage.sync.get(defaultSettings, (data) => {
  holdKey.value = data.holdKey;
  toggleKey.value = data.toggleKey;
  forwardKey.value = data.forwardKey;
  backwardKey.value = data.backwardKey;
  
  // Set theme
  if (data.theme === "cyberleaf") {
    document.body.classList.add("cyberleaf-theme");
  } else if (data.theme === "amethyst") {
    document.body.classList.add("amethyst-theme");
  } else if (data.theme === "ocean") {
    document.body.classList.add("ocean-theme");
  } else if (data.theme === "forest") {
    document.body.classList.add("forest-theme");
  }
  // Default is inferno theme (no class needed)
  
  // Show tutorial if first time
  if (!data.tutorialShown) {
    tutorial.classList.remove("hidden");
  } else {
    tutorial.classList.add("hidden");
  }
  
  // Highlight active preset
  updateActivePreset(data.speed);
});

// Preset buttons
presetButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    const presetSpeed = parseFloat(btn.dataset.speed);
    updateActivePreset(presetSpeed);
  });
});

function updateActivePreset(speedValue) {
  presetButtons.forEach(btn => {
    if (parseFloat(btn.dataset.speed) === speedValue) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });
}

// Save button
saveBtn.addEventListener("click", () => {
  const activePreset = document.querySelector(".preset.active");
  const speed = activePreset ? parseFloat(activePreset.dataset.speed) : 2;
  
  const settings = {
    speed: speed,
    holdKey: holdKey.value,
    toggleKey: toggleKey.value,
    forwardKey: forwardKey.value,
    backwardKey: backwardKey.value
  };
  
  chrome.storage.sync.set(settings, () => {
    // Visual feedback
    saveBtn.textContent = "✓ Saved!";
    setTimeout(() => {
      saveBtn.textContent = "Save";
    }, 1500);
  });
});

// Reset button
resetBtn.addEventListener("click", () => {
  if (confirm("Reset all settings to default?")) {
    chrome.storage.sync.set(defaultSettings, () => {
      holdKey.value = defaultSettings.holdKey;
      toggleKey.value = defaultSettings.toggleKey;
      forwardKey.value = defaultSettings.forwardKey;
      backwardKey.value = defaultSettings.backwardKey;
      updateActivePreset(defaultSettings.speed);
      
      resetBtn.textContent = "✓ Reset!";
      setTimeout(() => {
        resetBtn.textContent = "Reset";
      }, 1500);
    });
  }
});

// Theme toggle - cycles through inferno -> cyberleaf -> amethyst -> ocean -> forest
themeToggle.addEventListener("click", () => {
  const body = document.body;
  let newTheme;
  
  if (body.classList.contains("cyberleaf-theme")) {
    body.classList.remove("cyberleaf-theme");
    body.classList.add("amethyst-theme");
    newTheme = "amethyst";
  } else if (body.classList.contains("amethyst-theme")) {
    body.classList.remove("amethyst-theme");
    body.classList.add("ocean-theme");
    newTheme = "ocean";
  } else if (body.classList.contains("ocean-theme")) {
    body.classList.remove("ocean-theme");
    body.classList.add("forest-theme");
    newTheme = "forest";
  } else if (body.classList.contains("forest-theme")) {
    body.classList.remove("forest-theme");
    newTheme = "inferno";
  } else {
    body.classList.add("cyberleaf-theme");
    newTheme = "cyberleaf";
  }
  
  chrome.storage.sync.set({ theme: newTheme });
});

// Close tutorial
closeTutorial.addEventListener("click", () => {
  tutorial.classList.add("hidden");
  chrome.storage.sync.set({ tutorialShown: true });
});