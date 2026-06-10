const state = {
  autoRefreshLogs: false,
  currentView: 'dashboard'
};

const elements = {
  dashboard: document.getElementById('dashboard'),
  logs: document.getElementById('logs'),
  setup: document.getElementById('setup'),
  discord: document.getElementById('discord'),
  safety: document.getElementById('safety'),
  startup: document.getElementById('startup'),
  navButtons: document.querySelectorAll('header nav button'),
  footerStatus: document.getElementById('footer-status'),
  nextAction: document.getElementById('next-action'),
  logOutput: document.getElementById('log-output'),
  autoRefreshCheckbox: document.getElementById('auto-refresh-logs'),
  setupMilestones: document.getElementById('setup-milestones'),
  startupStatus: document.getElementById('startup-status'),
  discordConnected: document.getElementById('card-discord-connected'),
  discordInbound: document.getElementById('card-discord-inbound'),
  discordResponse: document.getElementById('card-discord-response'),
  discordSend: document.getElementById('card-discord-send'),
  discordError: document.getElementById('card-discord-error'),
  discordLocation: document.getElementById('card-discord-location'),
  discordLocationId: document.getElementById('card-discord-location-id'),
  discordThreadUsed: document.getElementById('card-discord-thread-used'),
  discordHomeDiff: document.getElementById('card-discord-home-diff'),
  discordPermissions: document.getElementById('card-discord-permissions'),
  discordNextStep: document.getElementById('discord-next-step'),
  discordReplyNote: document.getElementById('discord-reply-note')
};

function setFooter(message) {
  elements.footerStatus.textContent = message;
}

function setView(view) {
  state.currentView = view;
  elements.navButtons.forEach((button) => {
    button.classList.toggle('active', button.dataset.view === view);
  });
  Object.values(elements).forEach((el) => {
    if (el && el.classList && el.classList.contains('page')) {
      el.classList.toggle('active', el.id === view);
    }
  });
}

function renderStatusCard(id, text, status) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = text;
  el.className = `card status-card ${status === 'ok' ? 'status-ok' : status === 'warn' ? 'status-warn' : 'status-bad'}`;
}

function updateSetupGuide(data) {
  const milestones = [
    { label: 'Hermes installed', ready: data.hermesInstalled },
    { label: 'Setup completed', ready: data.hermesStatusOk },
    { label: 'Gateway service running', ready: data.gatewayRunning },
    { label: 'Discord setup needed/unknown', ready: data.discordConfigured === 'yes' },
    { label: 'Discord response unverified', ready: false }
  ];
  elements.setupMilestones.innerHTML = '';
  milestones.forEach((item) => {
    const li = document.createElement('li');
    li.textContent = `${item.label} — ${item.ready ? 'Done' : 'Pending'}`;
    elements.setupMilestones.appendChild(li);
  });
}

async function fetchStatus() {
  setFooter('Refreshing status...');
  const response = await fetch('/api/status');
  const data = await response.json();
  renderStatusCard('card-wsl', `WSL installed: ${data.wslInstalled ? 'yes' : 'no'}`, data.wslInstalled ? 'ok' : 'bad');
  renderStatusCard('card-hermes', `Hermes CLI: ${data.hermesInstalled ? 'installed' : 'missing'}`, data.hermesInstalled ? 'ok' : 'bad');
  renderStatusCard('card-local-test', `Local test: unknown`, 'warn');
  renderStatusCard('card-gateway-service', `Gateway service: ${data.gatewayServiceExists ? 'detected' : 'missing'}`, data.gatewayServiceExists ? 'ok' : 'bad');
  renderStatusCard('card-gateway-running', `Gateway running: ${data.gatewayRunning ? 'yes' : 'no'}`, data.gatewayRunning ? 'ok' : 'bad');
  const discordMessage = data.discordConfigured === 'yes' ? 'configured' : data.discordConfigured === 'no' ? 'not configured' : 'unknown';
  renderStatusCard('card-discord', `Discord: ${discordMessage}`, data.discordConfigured === 'yes' ? 'ok' : data.discordConfigured === 'no' ? 'warn' : 'warn');
  elements.nextAction.textContent = data.summary || 'Status loaded. Choose the next action.';
  updateSetupGuide(data);
  setFooter(`Last checked: ${new Date(data.lastChecked).toLocaleString()}`);
}

async function runLocalTest() {
  setFooter('Running local test...');
  const response = await fetch('/api/test/local', { method: 'POST' });
  const result = await response.json();
  const success = result.passed;
  renderStatusCard('card-local-test', `Local test: ${success ? 'pass' : 'fail'}`, success ? 'ok' : 'bad');
  setFooter(success ? 'Local Hermes test passed.' : 'Local Hermes test failed.');
}

async function runDoctor() {
  setFooter('Running Hermes doctor...');
  const response = await fetch('/api/doctor');
  const result = await response.json();
  elements.logOutput.textContent = result.lines.join('\n');
  setView('logs');
  setFooter('Doctor output loaded in logs view.');
}

async function runGatewayAction(action) {
  setFooter(`${action} gateway...`);
  const response = await fetch(`/api/gateway/${action}`, { method: 'POST' });
  const result = await response.json();
  setFooter(result.success ? `Gateway ${action} succeeded.` : `Gateway ${action} may have failed.`);
  await fetchStatus();
}

async function refreshLogs() {
  setFooter('Refreshing logs...');
  const response = await fetch('/api/logs');
  const result = await response.json();
  elements.logOutput.textContent = result.lines.join('\n');
  setFooter('Logs refreshed.');
}

async function prepareStartupDraft() {
  setFooter('Preparing startup draft...');
  const response = await fetch('/api/startup/prepare', { method: 'POST' });
  const result = await response.json();
  elements.startupStatus.textContent = result.message;
  setFooter('Startup draft prepared.');
}

async function fetchDiscordDiagnostics() {
  setFooter('Checking Discord diagnostics...');
  const response = await fetch('/api/discord/diagnostics');
  const result = await response.json();
  const diag = result.diagnostics;
  renderStatusCard('card-discord-connected', `Connected: ${diag.discordConnected === true ? 'yes' : diag.discordConnected === false ? 'no' : 'unknown'}`, diag.discordConnected === true ? 'ok' : 'warn');
  renderStatusCard('card-discord-inbound', `Inbound message: ${diag.inboundDetected ? 'yes' : 'no'}`, diag.inboundDetected ? 'ok' : 'bad');
  renderStatusCard('card-discord-response', `Response generated: ${diag.responseGenerated ? 'yes' : 'no'}`, diag.responseGenerated ? 'ok' : 'warn');
  renderStatusCard('card-discord-send', `Send attempted: ${diag.sendAttempted ? 'yes' : 'no'}`, diag.sendAttempted ? 'ok' : 'warn');
  renderStatusCard('card-discord-error', `Send error: ${diag.sendErrorDetected ? 'yes' : 'no'}`, diag.sendErrorDetected ? 'bad' : 'ok');
  renderStatusCard('card-discord-location', `Likely reply: ${diag.likelyReplyDestination || 'unknown'}`, diag.likelyReplyDestination && diag.likelyReplyDestination !== 'unknown' ? 'ok' : 'warn');
  renderStatusCard('card-discord-location-id', `Recent Discord ID: ${diag.recentDiscordLocation || 'unknown'}`, diag.recentDiscordLocation && diag.recentDiscordLocation !== 'unknown' ? 'ok' : 'warn');
  renderStatusCard('card-discord-thread-used', `Thread used: ${diag.threadUsed === true ? 'yes' : diag.threadUsed === false ? 'no' : 'unknown'}`, diag.threadUsed === true ? 'ok' : diag.threadUsed === false ? 'warn' : 'warn');
  renderStatusCard('card-discord-home-diff', `Home channel differs: ${diag.homeChannelDifferent === true ? 'yes' : diag.homeChannelDifferent === false ? 'no' : 'unknown'}`, diag.homeChannelDifferent === true ? 'warn' : diag.homeChannelDifferent === false ? 'ok' : 'warn');
  renderStatusCard('card-discord-permissions', `Permissions issue: ${diag.permissionsIssueSeen ? 'yes' : 'no'}`, diag.permissionsIssueSeen ? 'warn' : 'ok');

  if (diag.inboundDetected && diag.responseGenerated && diag.sendAttempted && !diag.sendErrorDetected) {
    elements.discordNextStep.textContent = 'Hermes probably responded, but visible reply is unconfirmed. Check Discord thread/channel/DM.';
    elements.discordReplyNote.textContent = 'Inbound message was seen and a send attempt was made, but the reply may be hidden in a thread or DM.';
  } else {
    elements.discordNextStep.textContent = diag.recommendedNextStep || 'Review Discord logs and retry diagnostics.';
    elements.discordReplyNote.textContent = 'Use the diagnostics refresh button to update the latest relay status and inspect thread/channel delivery.';
  }

  elements.logOutput.textContent = diag.evidence ? diag.evidence.join('\n') : 'No diagnostic evidence available.';
  setView('discord');
  setFooter('Discord diagnostics updated.');
}

async function showSetupInstructions() {
  const response = await fetch('/api/open/setup-gateway-instructions', { method: 'POST' });
  const result = await response.json();
  const instructions = [result.command, ...result.steps].join('\n');
  elements.logOutput.textContent = instructions;
  setView('logs');
  setFooter('Discord setup instructions shown.');
}

function wireEvents() {
  elements.navButtons.forEach((button) => {
    button.addEventListener('click', () => setView(button.dataset.view));
  });
  document.getElementById('refresh-status').addEventListener('click', fetchStatus);
  document.getElementById('run-local-test').addEventListener('click', runLocalTest);
  document.getElementById('run-doctor').addEventListener('click', runDoctor);
  document.getElementById('start-gateway').addEventListener('click', () => runGatewayAction('start'));
  document.getElementById('stop-gateway').addEventListener('click', () => runGatewayAction('stop'));
  document.getElementById('restart-gateway').addEventListener('click', () => runGatewayAction('restart'));
  document.getElementById('show-setup-instructions').addEventListener('click', showSetupInstructions);
  document.getElementById('check-discord-diagnostics').addEventListener('click', fetchDiscordDiagnostics);
  document.getElementById('prepare-startup-task').addEventListener('click', prepareStartupDraft);
  document.getElementById('refresh-logs').addEventListener('click', refreshLogs);
  elements.autoRefreshCheckbox.addEventListener('change', (event) => {
    state.autoRefreshLogs = event.target.checked;
  });
  document.getElementById('create-startup-draft').addEventListener('click', prepareStartupDraft);
}

function init() {
  wireEvents();
  setView('dashboard');
  fetchStatus();
  refreshLogs();
  setInterval(() => {
    if (state.autoRefreshLogs && state.currentView === 'logs') {
      refreshLogs();
    }
  }, 5000);
}

init();
