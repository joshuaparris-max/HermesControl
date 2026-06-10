const cards = document.getElementById("cards");
const subtitle = document.getElementById("subtitle");
const logsOutput = document.getElementById("logsOutput");
const logsTime = document.getElementById("logsTime");
const commandOutput = document.getElementById("commandOutput");
const discordState = document.getElementById("discordState");
const discordLogs = document.getElementById("discordLogs");
const discordStatusGrid = document.getElementById("discordStatusGrid");
const visibleReplyCheck = document.getElementById("visibleReplyCheck");

function statusClass(value) {
  if (value === true || value === "yes") return "yes";
  if (value === false || value === "no") return "no";
  if (String(value || "").toLowerCase().includes("responds")) return "unknown";
  return "unknown";
}

function statusText(value) {
  if (value === true) return "Yes";
  if (value === false) return "No";
  if (value === "" || value === null || typeof value === "undefined") return "Unknown";
  return String(value);
}

function renderCard(label, value) {
  const div = document.createElement("div");
  div.className = "card";
  div.innerHTML = `<div class="label"></div><div class="value ${statusClass(value)}"></div>`;
  div.querySelector(".label").textContent = label;
  div.querySelector(".value").textContent = statusText(value);
  return div;
}

function renderMiniStatus(label, value) {
  const div = document.createElement("div");
  div.className = "mini-status";
  div.innerHTML = `<span></span><strong class="${statusClass(value)}"></strong>`;
  div.querySelector("span").textContent = label;
  div.querySelector("strong").textContent = statusText(value);
  return div;
}

async function getJson(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
  return response.json();
}

async function refreshStatus() {
  subtitle.textContent = "Refreshing...";
  const data = await getJson("/api/status");
  const h = data.hermes || {};
  const wsl = data.wsl || {};
  cards.replaceChildren(
    renderCard("WSL installed", wsl.installed),
    renderCard("WSL distro running", wsl.distroRunning),
    renderCard("Hermes installed", h.installed),
    renderCard("Hermes CLI works", h.cliWorks),
    renderCard("Hermes local test", h.oneShotState ? h.oneShotState.label : h.oneShotWorks),
    renderCard("Hermes provider configured", h.providerConfigured),
    renderCard("Gateway configured", h.gatewayConfigured),
    renderCard("Gateway running", h.gatewayRunning),
    renderCard("Discord configured", h.discordConfigured),
    renderCard("Discord responding", h.discordResponding || "unknown"),
    renderCard("Last error", h.lastError || "None")
  );
  subtitle.textContent = `Last refresh ${new Date(data.refreshedAt).toLocaleString()}`;
  if (h.discordConfigured === true) {
    discordState.textContent = "Discord configured: yes. Responding is not proven until recent logs show message receive/send activity or you confirm the bot replied.";
  } else {
    discordState.textContent = "Discord not configured yet. Next command: hermes setup gateway";
  }
}

async function refreshLogs() {
  logsTime.textContent = "Refreshing logs...";
  const data = await getJson("/api/logs");
  const combined = [data.logs, data.auditGateway, data.auditStatus].filter(Boolean).join("\n\n");
  logsOutput.textContent = combined || "No logs found.";
  discordLogs.textContent = combined
    .split(/\r?\n/)
    .filter((line) => /discord|gateway|message|respond|connected|ready/i.test(line))
    .slice(-60)
    .join("\n") || "No recent Discord/gateway log lines found.";
  logsTime.textContent = `Status refresh time: ${new Date(data.refreshedAt).toLocaleString()}`;
}

async function runAction(url) {
  commandOutput.textContent = "Running...";
  const data = await getJson(url, { method: "POST" });
  if (data.classification) {
    commandOutput.textContent = `${data.classification.label}\n${data.classification.summary}\n\nOutput:\n${data.output || ""}`;
  } else {
    commandOutput.textContent = data.output || JSON.stringify(data, null, 2);
  }
  await refreshStatus();
}

async function checkDiscordLogs() {
  discordLogs.textContent = "Checking recent Discord logs...";
  const data = await getJson("/api/discord/check");
  const visibleConfirmed = visibleReplyCheck.checked;
  discordState.textContent = data.configured
    ? `Discord configured: yes. Pipeline complete: ${statusText(data.responding)}. Visible reply confirmed: ${statusText(visibleConfirmed)}`
    : "Discord not configured yet. Next command: hermes setup gateway";
  discordStatusGrid.replaceChildren(
    renderMiniStatus("Discord connected", data.connected),
    renderMiniStatus("Inbound Discord message detected", data.inboundMessageDetected),
    renderMiniStatus("Agent response generated", data.responseGenerated),
    renderMiniStatus("Discord send attempted", data.sendAttempted),
    renderMiniStatus("Discord send error detected", data.sendErrorDetected),
    renderMiniStatus("Visible reply confirmed by user", visibleConfirmed),
    renderMiniStatus("Likely reply location", data.likelyReplyLocation || "unknown")
  );
  discordLogs.textContent = `${data.note}\n\n${data.evidence}`;
}

document.querySelectorAll(".tab").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((tab) => tab.classList.remove("active"));
    document.querySelectorAll(".panel").forEach((panel) => panel.classList.remove("active"));
    button.classList.add("active");
    document.getElementById(button.dataset.tab).classList.add("active");
  });
});

document.getElementById("refreshBtn").addEventListener("click", refreshStatus);
document.getElementById("logsBtn").addEventListener("click", refreshLogs);
document.getElementById("doctorBtn").addEventListener("click", () => runAction("/api/doctor"));
document.getElementById("oneshotBtn").addEventListener("click", () => runAction("/api/oneshot"));
document.getElementById("mathBtn").addEventListener("click", () => runAction("/api/math"));
document.getElementById("discordCheckBtn").addEventListener("click", checkDiscordLogs);
visibleReplyCheck.checked = localStorage.getItem("hermesVisibleDiscordReply") === "true";
visibleReplyCheck.addEventListener("change", () => {
  localStorage.setItem("hermesVisibleDiscordReply", visibleReplyCheck.checked ? "true" : "false");
  checkDiscordLogs().catch((error) => {
    discordLogs.textContent = error.message;
  });
});
document.getElementById("gatewayStartBtn").addEventListener("click", () => runAction("/api/gateway/start"));
document.getElementById("gatewayStopBtn").addEventListener("click", () => runAction("/api/gateway/stop"));
document.getElementById("stopDashboardBtn").addEventListener("click", async () => {
  commandOutput.textContent = "Stopping dashboard...";
  const data = await getJson("/api/dashboard/stop", { method: "POST" });
  commandOutput.textContent = data.output || "Dashboard stopping.";
});
document.getElementById("reportBtn").addEventListener("click", async () => {
  window.open("/api/audit-report", "_blank", "noopener");
  commandOutput.textContent = "Opened audit report in a new tab.";
});

refreshStatus().then(refreshLogs).catch((error) => {
  subtitle.textContent = "Refresh failed";
  commandOutput.textContent = error.message;
});
