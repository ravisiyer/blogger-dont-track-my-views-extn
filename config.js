export const BLOG_DOMAINS = [
  "https://ravisiyer.blogspot.com",
  "https://ravisiyermisc.blogspot.com",
  "https://raviswdev.blogspot.com",
  "https://eklavyasai.blogspot.com",
  "https://tnarayanasasthri.blogspot.com"

];

export const BLOGGER_COOKIE_NAME = "_ns";
export const BLOGGER_COOKIE_VALUE = "2";
export const COOKIE_EXPIRY_DAYS = 400; // Chrome caps cookie lifetime at 400 days

// Set to false to disable the automatic check on Chrome startup (useful on low-power machines)
// export const ENABLE_STARTUP_CHECK = true;
export const ENABLE_STARTUP_CHECK = false;

// Delay (in minutes) before running the startup check (used when ENABLE_STARTUP_CHECK is true)
// export const STARTUP_DELAY_MINUTES = 1;  // 
export const STARTUP_DELAY_MINUTES = 10 / 60; // 10 seconds