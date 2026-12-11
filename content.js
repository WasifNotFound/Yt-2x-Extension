let settings = {
  speed: 2,
  holdKey: "Shift",
  toggleKey: "Control",
  forwardKey: "l",
  backwardKey: "j"
};

let originalSpeed = 1;
let isHolding = false;
let isToggled = false;
let speedIndicator = null;
let hideTimeout = null;
let fadeTimeout = null;

// Load settings
chrome.storage.sync.get(settings, (stored) => {
  settings = stored;
  console.log("Speed Boost settings loaded:", settings);
});

chrome.storage.onChanged.addListener((changes) => {
  for (let key in changes) {
    settings[key] = changes[key].newValue;
  }
});

function getVideo() {
  return document.querySelector("video");
}

// Create speed indicator overlay
function createAndShowIndicator(text) {
  // Remove any existing indicator
  const existing = document.getElementById("yt-speed-boost-indicator");
  if (existing) {
    existing.remove();
  }
  
  // Clear any existing timeouts
  if (hideTimeout) clearTimeout(hideTimeout);
  if (fadeTimeout) clearTimeout(fadeTimeout);
  
  // Create new indicator
  const indicator = document.createElement("div");
  indicator.id = "yt-speed-boost-indicator";
  
  // Set styles as individual properties for maximum compatibility
  const styles = {
    position: "fixed",
    top: "80px",
    right: "30px",
    background: "rgba(26, 15, 46, 0.95)",
    color: "#9d7fd9",
    padding: "15px 25px",
    borderRadius: "10px",
    fontSize: "28px",
    fontWeight: "bold",
    zIndex: "2147483647",
    pointerEvents: "none",
    border: "3px solid #5a3d7a",
    boxShadow: "0 6px 20px rgba(0, 0, 0, 0.7)",
    fontFamily: "Arial, sans-serif",
    display: "block",
    visibility: "visible",
    opacity: "0",
    transition: "opacity 0.3s ease"
  };
  
  Object.assign(indicator.style, styles);
  indicator.textContent = text;
  
  // Append to body
  document.body.appendChild(indicator);
  
  // Trigger fade in
  requestAnimationFrame(() => {
    indicator.style.opacity = "1";
  });
  
  console.log("Speed indicator created and added:", text);
  
  // Start fade out after 2.7 seconds
  fadeTimeout = setTimeout(() => {
    indicator.style.opacity = "0";
  }, 2700);
  
  // Remove after 3 seconds (after fade completes)
  hideTimeout = setTimeout(() => {
    if (indicator && indicator.parentNode) {
      indicator.remove();
    }
  }, 3000);
  
  return indicator;
}

function hideIndicator() {
  const indicator = document.getElementById("yt-speed-boost-indicator");
  if (indicator) {
    // Clear any existing timeouts
    if (hideTimeout) clearTimeout(hideTimeout);
    if (fadeTimeout) clearTimeout(fadeTimeout);
    
    // Fade out smoothly
    indicator.style.opacity = "0";
    
    // Remove after fade completes
    setTimeout(() => {
      if (indicator && indicator.parentNode) {
        indicator.remove();
      }
    }, 300);
  }
}

// Listen to all keydown events with capture to intercept before YouTube
document.addEventListener("keydown", (e) => {
  const video = getVideo();
  if (!video) return;
  
  // Ignore if typing in input field
  if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.isContentEditable) {
    return;
  }

  const key = e.key.toLowerCase();
  
  // HOLD MODE
  if (e.key === settings.holdKey && !isHolding && !e.repeat) {
    originalSpeed = video.playbackRate;
    video.playbackRate = settings.speed;
    isHolding = true;
    createAndShowIndicator(`${settings.speed.toFixed(2)}x`);
    console.log("Hold mode activated");
  }

  // TOGGLE MODE
  if (e.key === settings.toggleKey && !e.repeat) {
    isToggled = !isToggled;
    video.playbackRate = isToggled ? settings.speed : 1;
    if (isToggled) {
      createAndShowIndicator(`${settings.speed.toFixed(2)}x`);
    } else {
      hideIndicator();
    }
    console.log("Toggle mode:", isToggled);
  }
  
  // SKIP FORWARD 3 minutes (180 seconds)
  if (key === settings.forwardKey.toLowerCase() && !e.repeat) {
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    
    video.currentTime += 180;
    createAndShowIndicator("⏩ +3 min");
    console.log("Skip forward 3 min");
    return false;
  }
  
  // SKIP BACKWARD 3 minutes (180 seconds)
  if (key === settings.backwardKey.toLowerCase() && !e.repeat) {
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    
    video.currentTime -= 180;
    createAndShowIndicator("⏪ -3 min");
    console.log("Skip backward 3 min");
    return false;
  }
}, true); // Use capture phase to intercept before YouTube's handlers

document.addEventListener("keyup", (e) => {
  const video = getVideo();
  if (!video) return;

  if (e.key === settings.holdKey) {
    video.playbackRate = isToggled ? settings.speed : 1;
    isHolding = false;
    console.log("Hold mode deactivated");
  }
});