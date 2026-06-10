const express = require('express');
const path = require('path');
const fs = require('fs');
const { execFile } = require('child_process');

const app = express();
const appRoot = __dirname;
const dataPath = path.join(appRoot, 'data', 'state.json');
const scriptsDir = path.join(appRoot, 'scripts');
const port = 8787;
const WSL_PREFIX = 'source ~/.bashrc >/dev/null 2>&1; ';

app.use(express.json());
app.use(express.static(path.join(appRoot, 'public')));

function safeRedact(text) {
  if (!text) return '';
  const redacted = text
    .replace(/(OPENAI_API_KEY|OPENROUTER_API_KEY|DISCORD_TOKEN|GITHUB_TOKEN|ANTHROPIC_API_KEY|NOUS|AUTH|TOKEN|SECRET)\s*=\s*([^\n\r]*)/gi, '$1=[REDACTED]')
    .replace(/(Authorization:\s*Bearer\s+)([^\s\n\r]+)/gi, '$1[REDACTED]')
    .replace(/\bBearer\s+[^\s\n\r]+/gi, 'Bearer [REDACTED]')
    .replace(/\bTOKEN\s*[:=]\s*[^\s\n\r]+/gi, 'TOKEN=[REDACTED]')
    .replace(/\bSECRET\s*[:=]\s*[^\s\n\r]+/gi, 'SECRET=[REDACTED]')
    .replace(/\bDISCORD_TOKEN\s*[:=]\s*[^\s\n\r]+/gi, 'DISCORD_TOKEN=[REDACTED]')
    .replace(/\bGITHUB_TOKEN\s*[:=]\s*[^\s\n\r]+/gi, 'GITHUB_TOKEN=[REDACTED]')
    .replace(/\bAUTH\s*[:=]\s*[^\s\n\r]+/gi, 'AUTH=[REDACTED]')
    .replace(/\bNOUS\s*[:=]\s*[^\s\n\r]+/gi, 'NOUS=[REDACTED]')
    .replace(/\b[A-Za-z0-9_-]{32,}\b/g, '[REDACTED]')
    .replace(/\b[A-Za-z_][A-Za-z0-9_]*\s*=\s*[^\s\n\r]+/g, (match) => {
      const parts = match.split(/=/);
      return `${parts[0]}=[REDACTED]`;
    })
    .replace(/\b[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\b/g, '[REDACTED]');
  return redacted;
}

function runCommand(exe, args, timeout = 30000) {
  return new Promise((resolve) => {
    execFile(exe, args, { timeout, maxBuffer: 10 * 1024 * 1024 }, (error, stdout, stderr) => {
      const output = `${stdout || ''}${stderr || ''}`;
      resolve({
        success: !error || error.code === 0,
        code: error && typeof error.code === 'number' ? error.code : 0,
        timedOut: error && error.killed,
        stdout: safeRedact(output).trim(),
        rawStdout: output.trim()
      });
    });
  });
}

const allowedCommands = {
  listDistros: { exe: 'wsl.exe', args: ['-l', '-v'], timeout: 20000 },
  commandHermes: { exe: 'wsl.exe', args: ['-e', 'bash', '-lc', `${WSL_PREFIX} command -v hermes`], timeout: 20000 },
  hermesStatus: { exe: 'wsl.exe', args: ['-e', 'bash', '-lc', `${WSL_PREFIX} hermes status`], timeout: 60000 },
  gatewayIsActive: { exe: 'wsl.exe', args: ['-e', 'bash', '-lc', `${WSL_PREFIX} systemctl --user is-active hermes-gateway.service || true`], timeout: 20000 },
  gatewayStatus: { exe: 'wsl.exe', args: ['-e', 'bash', '-lc', `${WSL_PREFIX} systemctl --user status hermes-gateway.service --no-pager || true`], timeout: 20000 },
  localTest: { exe: 'wsl.exe', args: ['-e', 'bash', '-lc', `${WSL_PREFIX} hermes -z 'Reply exactly: Hermes local one-shot OK'`], timeout: 90000 },
  gatewayRestart: { exe: 'wsl.exe', args: ['-e', 'bash', '-lc', `${WSL_PREFIX} systemctl --user restart hermes-gateway.service && systemctl --user is-active hermes-gateway.service`], timeout: 30000 },
  gatewayStop: { exe: 'wsl.exe', args: ['-e', 'bash', '-lc', `${WSL_PREFIX} systemctl --user stop hermes-gateway.service && systemctl --user is-active hermes-gateway.service || true`], timeout: 30000 },
  gatewayStart: { exe: 'wsl.exe', args: ['-e', 'bash', '-lc', `${WSL_PREFIX} systemctl --user start hermes-gateway.service && systemctl --user is-active hermes-gateway.service`], timeout: 30000 },
  logs: { exe: 'wsl.exe', args: ['-e', 'bash', '-lc', `${WSL_PREFIX} hermes logs --since 1h | tail -n 200`], timeout: 40000 },
  doctor: { exe: 'wsl.exe', args: ['-e', 'bash', '-lc', `${WSL_PREFIX} hermes doctor`], timeout: 60000 },
  discordDiagnostics: { exe: 'wsl.exe', args: ['-e', 'bash', '-lc', `${WSL_PREFIX} hermes logs --since 30m | tail -n 300`], timeout: 60000 },
  configExists: { exe: 'wsl.exe', args: ['-e', 'bash', '-lc', `${WSL_PREFIX} test -f ~/.hermes/config.yaml && echo CONFIG_EXISTS || echo CONFIG_MISSING`], timeout: 20000 },
  envExists: { exe: 'wsl.exe', args: ['-e', 'bash', '-lc', `${WSL_PREFIX} test -f ~/.hermes/.env && echo ENV_EXISTS || echo ENV_MISSING`], timeout: 20000 },
  envVars: { exe: 'wsl.exe', args: ['-e', 'bash', '-lc', `${WSL_PREFIX} if [ -f ~/.hermes/.env ]; then grep -E '^[A-Za-z_][A-Za-z0-9_]*=' ~/.hermes/.env | sed 's/=.*//' | sort | uniq || true; fi`], timeout: 20000 },
  authExists: { exe: 'wsl.exe', args: ['-e', 'bash', '-lc', `${WSL_PREFIX} test -f ~/.hermes/auth.json && echo AUTH_EXISTS || echo AUTH_MISSING`], timeout: 20000 },
  platformHints: { exe: 'wsl.exe', args: ['-e', 'bash', '-lc', `${WSL_PREFIX} if [ -f ~/.hermes/config.yaml ]; then grep -iE 'gateway|discord|telegram|whatsapp|email|slack|signal|wecom|qqbot|yap|platform' ~/.hermes/config.yaml | sed -E 's/:(.*)/: [REDACTED]/' | head -n 20 || true; fi`], timeout: 20000 }
};

function loadState() {
  try {
    return JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  } catch (error) {
    return { lastAction: null, startupDraftCreated: false };
  }
}

function saveState(state) {
  fs.writeFileSync(dataPath, JSON.stringify(state, null, 2), 'utf8');
}

function parseDiscordConfigured(output) {
  const normalized = output.replace(/\r/g, '');
  if (/Discord\s+✓\s+configured/i.test(normalized)) return true;
  if (/Discord\s+✗\s+not configured/i.test(normalized)) return false;
  if (/Discord\s+configured/i.test(normalized)) return true;
  return 'unknown';
}

function parseGatewayActive(output) {
  const active = output.trim();
  if (active === 'active') return true;
  if (active === 'inactive' || active === 'failed' || active === 'unknown') return false;
  return false;
}

function parseSummary(statusOut, gatewayActive, serviceStatusOut) {
  const summaryLines = [];
  if (gatewayActive) summaryLines.push('Gateway service appears active.');
  else summaryLines.push('Gateway service is not active.');
  const discordStatus = parseDiscordConfigured(statusOut);
  if (discordStatus === true) summaryLines.push('Discord configuration appears present.');
  if (discordStatus === false) summaryLines.push('Discord configuration appears missing.');
  if (discordStatus === 'unknown') summaryLines.push('Discord configuration could not be inferred.');
  if (/loaded active running/i.test(serviceStatusOut)) summaryLines.push('Hermes gateway systemd unit is loaded and running.');
  return summaryLines.join(' ');
}

function parseDiscordDiagnostics(logText) {
  const normalized = logText.replace(/\r/g, '');
  const lines = normalized.split(/\n/).map((line) => line.trim()).filter(Boolean);
  const evidence = [];
  let discordConnected = false;
  let inboundDetected = false;
  let responseGenerated = false;
  let sendAttempted = false;
  let sendErrorDetected = false;
  let likelyReplyDestination = 'unknown';
  let threadUsed = false;
  let homeChannelDifferent = 'unknown';
  let permissionsIssueSeen = false;
  let possibleIssue = 'unknown';

  const addEvidence = (line) => {
    if (line && !evidence.includes(line)) evidence.push(line);
  };

  const matchLine = (pattern) => lines.find((line) => pattern.test(line));

  const connectedLine = matchLine(/discord\] Connected|discord connected|Shard ID None has connected|Connected as .*#/i);
  if (connectedLine) {
    discordConnected = true;
    addEvidence(connectedLine);
  }

  const inboundPatterns = [
    /received.*message/i,
    /incoming.*message/i,
    /message.*received/i,
    /discord.*message/i,
    /on_message/i,
    /message from/i,
    /inbound.*discord/i,
    /received.*from .*discord/i
  ];
  inboundDetected = inboundPatterns.some((pattern) => {
    const line = matchLine(pattern);
    if (line) addEvidence(line);
    return !!line;
  });

  const responsePatterns = [
    /response.*generated/i,
    /generated.*response/i,
    /assistant.*response/i,
    /output.*generated/i,
    /reply.*ready/i,
    /output.*prepared/i
  ];
  responseGenerated = responsePatterns.some((pattern) => {
    const line = matchLine(pattern);
    if (line) addEvidence(line);
    return !!line;
  });

  const sendPatterns = [
    /sending response/i,
    /send.*message/i,
    /message.*sent/i,
    /discord.*send/i,
    /sent.*discord/i,
    /dispatch.*message/i,
    /button.*send/i
  ];
  sendAttempted = sendPatterns.some((pattern) => {
    const line = matchLine(pattern);
    if (line) addEvidence(line);
    return !!line;
  });

  const errorPatterns = [
    /forbidden/i,
    /missing access/i,
    /missing permissions/i,
    /privileged intents/i,
    /message content intent/i,
    /intent.*required/i,
    /401 Unauthorized/i,
    /403 Forbidden/i,
    /cannot send messages/i,
    /cannot send/i,
    /error.*sending/i
  ];
  sendErrorDetected = errorPatterns.some((pattern) => {
    const line = matchLine(pattern);
    if (line) addEvidence(line);
    return !!line;
  });

  const userLine = matchLine(/from\s+.*#\d{4}|user.*[:=]\s*.*#\d{4}/i);
  if (userLine) addEvidence(userLine);

  const messageLine = matchLine(/message.*(?:text|content|body)|content.*message|from .*:\s*.*/i);
  if (messageLine) {
    const truncated = messageLine.length > 80 ? `${messageLine.slice(0, 77)}...` : messageLine;
    addEvidence(`Inbound message sample: ${truncated}`);
  }

  const destinationPatterns = [
    /(?:channel|thread|chat).*[:=]\s*\d{5,}/i,
    /home channel discord:\s*\d{5,}/i,
    /guild.*[:=]\s*\d{5,}/i
  ];
  const homeChannelIds = new Set();
  for (const pattern of destinationPatterns) {
    const line = matchLine(pattern);
    if (line) {
      const match = line.match(/(?:channel|thread|chat|guild).*[:=]\s*(\d{5,})/i);
      if (match) {
        likelyReplyDestination = line.trim();
        addEvidence(`Likely reply location: ${likelyReplyDestination}`);
        if (/home channel/i.test(line)) {
          homeChannelIds.add(match[1]);
        }
        if (/thread/i.test(line)) {
          threadUsed = true;
        }
        break;
      }
    }
  }

  threadUsed = threadUsed || /thread/i.test(normalized);
  const homeMatches = Array.from(normalized.matchAll(/home channel.*[:=]\s*(\d{5,})/gi)).map((m) => m[1]);
  homeMatches.forEach((id) => homeChannelIds.add(id));
  if (likelyReplyDestination !== 'unknown') {
    const replyIdMatch = likelyReplyDestination.match(/(\d{5,})/);
    if (replyIdMatch) {
      const replyId = replyIdMatch[1];
      homeChannelDifferent = homeChannelIds.size > 0 && !homeChannelIds.has(replyId) ? true : homeChannelIds.size > 0 ? false : 'unknown';
    }
  }

  permissionsIssueSeen = sendErrorDetected;

  if (sendErrorDetected) {
    possibleIssue = 'Discord send error or missing permissions likely prevented reply delivery.';
  } else if (inboundDetected && responseGenerated && !sendAttempted) {
    possibleIssue = 'Response was generated but no send attempt was detected.';
  } else if (inboundDetected && !responseGenerated) {
    possibleIssue = 'Incoming Discord message was detected, but Hermes did not generate a response.';
  } else if (!inboundDetected && discordConnected) {
    possibleIssue = 'Discord connected, but no inbound message was detected in recent logs.';
  } else {
    possibleIssue = 'Unable to determine the exact Discord delivery issue from logs.';
  }

  let recommendedNextStep = 'Send a test message in Discord and rerun diagnostics.';
  if (sendErrorDetected) {
    recommendedNextStep = 'Check bot permissions, channel/thread access, and Discord Developer intent settings.';
  } else if (inboundDetected && !responseGenerated) {
    recommendedNextStep = 'Inspect Hermes response generation logs and ensure the bot is allowed to reply.';
  } else if (inboundDetected && responseGenerated && !sendAttempted) {
    recommendedNextStep = 'Inspect why Hermes generated a response but did not attempt to send it.';
  }

  return {
    discordConnected: discordConnected ? true : 'unknown',
    inboundDetected,
    responseGenerated,
    sendAttempted,
    sendErrorDetected,
    permissionsIssueSeen,
    likelyReplyDestination,
    recentDiscordLocation: likelyReplyDestination,
    threadUsed,
    homeChannelDifferent,
    possibleIssue,
    recommendedNextStep,
    evidence: evidence.slice(0, 20)
  };
}

app.get('/api/status', async (req, res) => {
  const status = { warned: [], warnings: [], lastChecked: new Date().toISOString() };
  const [wslRes, hermesPathRes, statusRes, activeRes, serviceRes] = await Promise.all([
    runCommand(allowedCommands.listDistros.exe, allowedCommands.listDistros.args, allowedCommands.listDistros.timeout),
    runCommand(allowedCommands.commandHermes.exe, allowedCommands.commandHermes.args, allowedCommands.commandHermes.timeout),
    runCommand(allowedCommands.hermesStatus.exe, allowedCommands.hermesStatus.args, allowedCommands.hermesStatus.timeout),
    runCommand(allowedCommands.gatewayIsActive.exe, allowedCommands.gatewayIsActive.args, allowedCommands.gatewayIsActive.timeout),
    runCommand(allowedCommands.gatewayStatus.exe, allowedCommands.gatewayStatus.args, allowedCommands.gatewayStatus.timeout)
  ]);

  const distroDetected = wslRes.success && !!wslRes.stdout.trim();
  const wslInstalled = wslRes.success;
  const hermesInstalled = hermesPathRes.success && !!hermesPathRes.stdout.trim();
  const hermesStatusOk = statusRes.success;
  const gatewayRunning = parseGatewayActive(activeRes.stdout);
  const gatewayServiceExists = serviceRes.success || serviceRes.stdout.trim().length > 0;
  const discordConfigured = parseDiscordConfigured(statusRes.stdout);
  const summary = parseSummary(statusRes.stdout, gatewayRunning, serviceRes.stdout);

  if (!wslInstalled) status.warnings.push('WSL does not appear to be installed or is not accessible.');
  if (!hermesInstalled) status.warnings.push('Hermes CLI not found in WSL environment.');
  if (!hermesStatusOk) status.warnings.push('Hermes status command returned an error.');
  if (!gatewayServiceExists) status.warnings.push('Hermes gateway service could not be detected.');
  if (!gatewayRunning) status.warnings.push('Hermes gateway service is not active.');
  if (discordConfigured === false) status.warnings.push('Discord does not appear to be configured.');

  res.json({
    wslInstalled,
    distroDetected,
    hermesInstalled,
    hermesStatusOk,
    gatewayServiceExists,
    gatewayRunning,
    discordConfigured,
    lastChecked: status.lastChecked,
    summary,
    warnings: status.warnings,
    raw: {
      wsl: wslRes.stdout,
      hermesPath: hermesPathRes.stdout,
      hermesStatus: statusRes.stdout,
      gatewayActive: activeRes.stdout,
      gatewayService: serviceRes.stdout
    }
  });
});

app.post('/api/test/local', async (req, res) => {
  const result = await runCommand(allowedCommands.localTest.exe, allowedCommands.localTest.args, allowedCommands.localTest.timeout);
  const passed = result.success && /Hermes local one-shot OK/i.test(result.stdout);
  res.json({
    passed,
    output: result.stdout || result.rawStdout,
    code: result.code,
    timedOut: result.timedOut
  });
});

app.post('/api/gateway/restart', async (req, res) => {
  const result = await runCommand(allowedCommands.gatewayRestart.exe, allowedCommands.gatewayRestart.args, allowedCommands.gatewayRestart.timeout);
  const active = /active/i.test(result.stdout);
  res.json({
    success: result.success && active,
    output: result.stdout || result.rawStdout,
    code: result.code,
    gatewayActive: active
  });
});

app.post('/api/gateway/stop', async (req, res) => {
  const result = await runCommand(allowedCommands.gatewayStop.exe, allowedCommands.gatewayStop.args, allowedCommands.gatewayStop.timeout);
  const active = /active/i.test(result.stdout);
  res.json({
    success: result.success && !active,
    output: result.stdout || result.rawStdout,
    code: result.code,
    gatewayActive: active
  });
});

app.post('/api/gateway/start', async (req, res) => {
  const result = await runCommand(allowedCommands.gatewayStart.exe, allowedCommands.gatewayStart.args, allowedCommands.gatewayStart.timeout);
  const active = /active/i.test(result.stdout);
  res.json({
    success: result.success && active,
    output: result.stdout || result.rawStdout,
    code: result.code,
    gatewayActive: active
  });
});

app.get('/api/logs', async (req, res) => {
  const result = await runCommand(allowedCommands.logs.exe, allowedCommands.logs.args, allowedCommands.logs.timeout);
  const lines = (result.stdout || '').split(/\r?\n/).slice(-200);
  res.json({ lines, success: result.success, code: result.code });
});

app.get('/api/doctor', async (req, res) => {
  const result = await runCommand(allowedCommands.doctor.exe, allowedCommands.doctor.args, allowedCommands.doctor.timeout);
  const lines = (result.stdout || '').split(/\r?\n/);
  res.json({ lines, success: result.success, code: result.code });
});

app.get('/api/config-summary', async (req, res) => {
  const [configRes, envRes, envVarsRes, authRes, platformHintsRes] = await Promise.all([
    runCommand(allowedCommands.configExists.exe, allowedCommands.configExists.args, allowedCommands.configExists.timeout),
    runCommand(allowedCommands.envExists.exe, allowedCommands.envExists.args, allowedCommands.envExists.timeout),
    runCommand(allowedCommands.envVars.exe, allowedCommands.envVars.args, allowedCommands.envVars.timeout),
    runCommand(allowedCommands.authExists.exe, allowedCommands.authExists.args, allowedCommands.authExists.timeout),
    runCommand(allowedCommands.platformHints.exe, allowedCommands.platformHints.args, allowedCommands.platformHints.timeout)
  ]);

  const configExists = configRes.stdout.includes('CONFIG_EXISTS');
  const envExists = envRes.stdout.includes('ENV_EXISTS');
  const authExists = authRes.stdout.includes('AUTH_EXISTS');
  const envVariableNames = envVarsRes.stdout.split(/\r?\n/).filter((line) => line.trim().length > 0);
  const platformHints = platformHintsRes.stdout.split(/\r?\n/).filter((line) => line.trim().length > 0);

  res.json({
    configExists,
    envExists,
    envVariableNames,
    authExists,
    platformHints,
    warnings: []
  });
});

app.get('/api/discord/status', async (req, res) => {
  const [statusRes, logsRes, configRes] = await Promise.all([
    runCommand(allowedCommands.hermesStatus.exe, allowedCommands.hermesStatus.args, allowedCommands.hermesStatus.timeout),
    runCommand(allowedCommands.logs.exe, allowedCommands.logs.args, allowedCommands.logs.timeout),
    runCommand(allowedCommands.configExists.exe, allowedCommands.configExists.args, allowedCommands.configExists.timeout)
  ]);

  const configured = parseDiscordConfigured(statusRes.stdout);
  const connected = /Discord\] Connected|discord connected|Shard ID None has connected/i.test(logsRes.stdout) ? 'yes' : 'unknown';
  const evidence = [];
  if (configured === true) evidence.push('Discord appears configured in Hermes status.');
  if (connected === 'yes') evidence.push('Recent logs show Discord connected.');
  if (configured === false) evidence.push('Discord is not configured.');
  const nextAction = configured === true ? 'Use Discord to send a test message and inspect logs.' : 'Run hermes setup gateway in WSL and choose Discord.';

  res.json({
    configured: configured === true ? 'yes' : configured === false ? 'no' : 'unknown',
    connected,
    responding: 'unknown',
    evidence: evidence.map(safeRedact),
    nextAction
  });
});

app.get('/api/discord/diagnostics', async (req, res) => {
  const result = await runCommand(allowedCommands.discordDiagnostics.exe, allowedCommands.discordDiagnostics.args, allowedCommands.discordDiagnostics.timeout);
  const diagnostics = parseDiscordDiagnostics(result.stdout || result.rawStdout);
  diagnostics.rawLogSnippet = (result.stdout || '').split(/\r?\n/).slice(-30).map(safeRedact);
  res.json({ success: result.success, code: result.code, diagnostics });
});

app.post('/api/open/setup-gateway-instructions', (req, res) => {
  res.json({
    command: 'hermes setup gateway',
    steps: [
      'Run this command inside WSL under user joshu.',
      'Choose Discord when prompted.',
      'Paste the bot token only into the Hermes wizard, not into this app.',
      'After setup completes, restart the gateway service with systemctl --user restart hermes-gateway.service.',
      'Then verify Discord by sending a message and checking logs with hermes logs -f.'
    ]
  });
});

app.post('/api/startup/prepare', (req, res) => {
  const targetPath = path.join(scriptsDir, 'install-hermes-gateway-startup-task-DRAFT.ps1');
  const content = `<#\nDRAFT: this PowerShell script would create a Windows Scheduled Task for Hermes gateway startup.\nIt is not executed by the app and does not register the task automatically.\n\nTask details:\n- Name: Hermes WSL Gateway Runner\n- Trigger: At user logon\n- Action: Run start-hermes-gateway.ps1 from the Hermes control app directory\n- Execution policy: Bypass for this one command only\n\nTo enable this safely later, review the draft and run it manually after Discord is verified.\n#>\n\nWrite-Output 'DRAFT: this file describes a startup task but does not register it.'\nWrite-Output 'Review and run manually only after manual Discord checks are complete.'\n`;
  fs.writeFileSync(targetPath, content, 'utf8');
  const state = loadState();
  state.startupDraftCreated = true;
  state.lastAction = `startup draft prepared at ${new Date().toISOString()}`;
  saveState(state);
  res.json({ success: true, path: targetPath, message: 'Draft startup task script created.' });
});

app.get('/api/state', (req, res) => {
  res.json(loadState());
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.listen(port, '127.0.0.1', () => {
  console.log(`Hermes Control App listening on http://localhost:${port}`);
});
