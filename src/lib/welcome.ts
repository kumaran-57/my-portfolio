export const WELCOME_PAUSE_MS = 60 * 60 * 1000;
export const WELCOME_REPLAY = "portfolio-welcome-replay";
export const welcomeStartupScript = `(() => {
  const now = Date.now();
  let last = 0;
  try { last = Number(localStorage.getItem("portfolio-last-visit")); } catch {}
  const preview = new URLSearchParams(window.location.search).get("welcome") === "1";
  if (preview || !last || now - last >= ${WELCOME_PAUSE_MS}) document.documentElement.dataset.welcome = "show";
  try { localStorage.setItem("portfolio-last-visit", String(now)); } catch {}
})();`;
