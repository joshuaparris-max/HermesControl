const express = require("express");
const fs = require("fs");
const path = require("path");
const { execFile, spawn } = require("child_process");

const app = express();
const port = Number(process.env.PORT || 3838);
const auditRoot = path.resolve(__dirname, "..");
const publicRoot = path.join(__dirname, "public");

let gatewayProcess = null;

app.use(express.json());
app.use(express.static(publicRoot));

function redact(input) {
  return String(input || "")
    .replace(/(api[_-]?key|token|secret|password|passwd|bearer|authorization|auth|cookie|credential)(\s*[:=]\s*)[^\s'",}]+/gi, "$1$2[REDACTED]")
    .replace(/Bearer\s+[A-Za-z0-9._~+/-]+=*/gi, "Bearer [REDACTED]")
    .replace(/mfa\.[A-Za-z0-9_-]{20,}/g, "[REDACTED]")
    .replace(/[A-Za-z0-9_-]{24}\.[A-Za-z0-9_-]{6}\.[A-Za-z0-9_-]{25,}/g, "[REDACTED]")
    .replace(/sk-[A-Za-z0-9_-]{20,}/g, "[REDACTED]")
    .replace(/gh[pousr]_[A-Za-z0-9_]{20,}/g, "[REDACTED]")
    .replace(/github_pat_[A-Za-z0-9_]{20,}/g, "[REDACTED]");
}

function runWsl(command, timeoutMs = 30000) {
  return new Promise((resolve) => {
    const child = execFile(
      "wsl.exe",
      ["-e", "bash", "-lc", command],
      { timeout: timeoutMs, windowsHide: true, maxBuffer: 1024 * 1024 },
      (error, stdout, stderr) => {
        resolve({
          ok: !error,
          code: error && typeof error.code !== "undefined" ? error.code : 0,
          timedOut: Boolean(error && error.killed),
          output: redact(`${stdout || ""}${stderr || ""}`).trim()
        });
      }
    );
    child.on("error", (error) => {
      resolve({ ok: false, code: error.code || 1, timedOut: false, output: redact(error.message) });
    });
  });
}

function runExe(file, args, timeoutMs = 10000) {
  return new Promise((resolve) => {
    execFile(file, args, { timeout: timeoutMs, windowsHide: true, maxBuffer: 1024 * 1024 }, (error, stdout, stderr) => {
      resolve({
        ok: !error,
        output: redact(`${stdout || ""}${stderr || ""}`).replace(/\u0000/g, "").trim()
      });
    });
  });
}

function readJsonSafe(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8").replace(/^\uFEFF/, ""));
  } catch {
    return null;
  }
}

function tailFile(file, lines = 100) {
  try {
    const text = fs.readFileSync(file, "utf8");
    return redact(text.split(/\r?\n/).slice(-lines).join("\n"));
  } catch {
    return "";
  }
}

function classifyOneShot(result) {
  if (result.output && /HERMES_OK/i.test(result.output)) {
    return {
      exact: true,
      responds: true,
      label: "Pass",
      summary: "Hermes returned HERMES_OK."
    };
  }
  if (result.ok && result.output && result.output.trim()) {
    return {
      exact: false,
      responds: true,
      label: "Hermes responds, but exact test failed",
      summary: "Hermes returned output, but it did not contain HERMES_OK."
    };
  }
  return {
    exact: false,
    responds: false,
    label: "Fail",
    summary: result.timedOut ? "Hermes local test timed out." : "Hermes did not return output."
  };
}

function discordEvidenceFrom(text) {
  const lines = String(text || "").split(/\r?\n/);
  const matches = lines.filter((line) => /discord|gateway|message|response|send|sent|thread|channel|chat=|Forbidden|Missing|HTTPException|error/i.test(line));
  const connected = lines.some((line) => /\[Discord\] Connected|discord connected/i.test(line));
  const inbound = lines.some((line) => /conversation turn:.*platform=discord|inbound.*discord|discord.*inbound|msg='\[[^\]]+\]/i.test(line));
  const responseGenerated = lines.some((line) => /response ready: platform=discord|Turn ended:.*response_len=/i.test(line));
  const sendAttempted = lines.some((line) => /\[Discord\] Sending response|Sending response .* to /i.test(line));
  const sendError = lines.some((line) =>
    !/connect timed out|Reconnect discord error/i.test(line) &&
    /Forbidden|Missing Access|Missing Permissions|HTTPException|send.*failed|failed.*send|discord error.*send/i.test(line)
  );
  const locationLine = [...lines].reverse().find((line) => /response ready: platform=discord chat=|Sending response .* to |discord:.*\[[0-9:]+\]/i.test(line)) || "";
  const locationMatch = locationLine.match(/chat=([0-9:]+)/i) || locationLine.match(/to ([0-9:]+)/i) || locationLine.match(/\[([0-9:]+)\]/);
  return {
    connected,
    inbound,
    responseGenerated,
    sendAttempted,
    sendError,
    pipelineComplete: inbound && responseGenerated && sendAttempted && !sendError,
    likelyReplyLocation: locationMatch ? locationMatch[1] : "unknown",
    evidence: matches.slice(-80).join("\n"),
    strongEvidenceCount: [inbound, responseGenerated, sendAttempted].filter(Boolean).length
  };
}

async function collectStatus() {
  const findings = readJsonSafe(path.join(auditRoot, "findings.json")) || {};
  let wslList = await runExe("wsl.exe", ["-l", "-v"], 10000);
  const whichHermes = await runWsl("source ~/.bashrc >/dev/null 2>&1; command -v hermes", 20000);
  const status = await runWsl("source ~/.bashrc >/dev/null 2>&1; hermes status", 30000);
  const envVars = await runWsl("if [ -f ~/.hermes/.env ]; then awk -F= '/^[A-Za-z_][A-Za-z0-9_]*=/{print $1}' ~/.hermes/.env; fi", 10000);
  const configMentions = await runWsl("if [ -f ~/.hermes/config.yaml ]; then grep -Eini 'discord|gateway|platforms|messaging|provider|model' ~/.hermes/config.yaml || true; fi", 10000);
  const processList = await runWsl("ps -eo pid,ppid,comm,args | grep -Ei 'hermes|gateway|discord' | grep -v grep || true", 10000);
  wslList = await runExe("wsl.exe", ["-l", "-v"], 10000);

  const output = `${status.output}\n${configMentions.output}\n${envVars.output}`;
  const gatewayRunning = /hermes.*gateway|gateway.*hermes/i.test(processList.output) || Boolean(gatewayProcess);
  const discordConfigured = /discord/i.test(output);
  const gatewayConfigured = /gateway|platforms|messaging/i.test(output);
  const providerConfigured = /provider|model|nous|stepfun/i.test(output);
  const savedOneShot = findings.hermes && findings.hermes.oneShotState;
  const oneShotState = savedOneShot || {
    exact: Boolean(findings.hermes && findings.hermes.oneShotWorks),
    responds: Boolean(findings.hermes && findings.hermes.oneShotResponds),
    label: findings.hermes && findings.hermes.oneShotResponds
      ? "Hermes responds, but exact test failed"
      : "Not verified",
    summary: findings.hermes && findings.hermes.lastError ? findings.hermes.lastError : ""
  };

  return {
    refreshedAt: new Date().toISOString(),
    windows: findings.windows || {},
    wsl: {
      ...(findings.wsl || {}),
      installed: wslList.ok || Boolean(findings.wsl && findings.wsl.installed),
      distroStatus: wslList.output || (findings.wsl && findings.wsl.distroStatus) || "",
      distroRunning: /Running/i.test(wslList.output)
    },
    hermes: {
      ...(findings.hermes || {}),
      installed: whichHermes.ok && Boolean(whichHermes.output),
      installPath: whichHermes.output || (findings.hermes && findings.hermes.installPath) || "",
      cliWorks: whichHermes.ok && Boolean(whichHermes.output),
      oneShotWorks: oneShotState.exact,
      oneShotResponds: oneShotState.responds,
      oneShotState,
      providerConfigured,
      gatewayConfigured,
      gatewayRunning,
      discordConfigured,
      discordResponding: "unknown",
      lastError: status.ok ? "" : status.output || "hermes status failed"
    }
  };
}

app.get("/api/status", async (_req, res) => {
  res.json(await collectStatus());
});

app.get("/api/logs", async (_req, res) => {
  const logs = await runWsl("source ~/.bashrc >/dev/null 2>&1; hermes logs --since 1h 2>/dev/null || true; for f in ~/.hermes/logs/*.log ~/.hermes/logs/errors.log; do [ -f \"$f\" ] && echo \"--- $f ---\" && tail -n 100 \"$f\"; done", 30000);
  res.json({
    refreshedAt: new Date().toISOString(),
    logs: logs.output.split(/\r?\n/).slice(-300).join("\n"),
    auditStatus: tailFile(path.join(auditRoot, "raw-hermes-status.txt"), 100),
    auditGateway: tailFile(path.join(auditRoot, "raw-gateway-status.txt"), 100)
  });
});

app.post("/api/doctor", async (_req, res) => {
  res.json(await runWsl("source ~/.bashrc >/dev/null 2>&1; hermes doctor", 60000));
});

app.post("/api/oneshot", async (_req, res) => {
  const result = await runWsl("source ~/.bashrc >/dev/null 2>&1; hermes -z 'Say only HERMES_OK'", 120000);
  res.json({ ...result, test: "Say only HERMES_OK", classification: classifyOneShot(result) });
});

app.post("/api/math", async (_req, res) => {
  const result = await runWsl("source ~/.bashrc >/dev/null 2>&1; hermes -z 'What is 2 plus 2?'", 120000);
  res.json({ ...result, test: "What is 2 plus 2?" });
});

app.get("/api/discord/check", async (_req, res) => {
  const config = await runWsl("if [ -f ~/.hermes/.env ]; then awk -F= '/^[A-Za-z_][A-Za-z0-9_]*=/{print $1}' ~/.hermes/.env; fi; if [ -f ~/.hermes/config.yaml ]; then grep -Eini 'discord|gateway|platforms|messaging' ~/.hermes/config.yaml || true; fi", 15000);
  const logs = await runWsl("source ~/.bashrc >/dev/null 2>&1; hermes logs --since 15m 2>/dev/null || true; for f in ~/.hermes/logs/*.log ~/.hermes/logs/errors.log; do [ -f \"$f\" ] && echo \"--- $f ---\" && tail -n 200 \"$f\"; done", 30000);
  const evidence = discordEvidenceFrom(logs.output);
  res.json({
    refreshedAt: new Date().toISOString(),
    configured: /discord/i.test(config.output),
    connected: evidence.connected,
    inboundMessageDetected: evidence.inbound,
    responseGenerated: evidence.responseGenerated,
    sendAttempted: evidence.sendAttempted,
    sendErrorDetected: evidence.sendError,
    responding: evidence.pipelineComplete ? true : "unknown",
    likelyReplyLocation: evidence.likelyReplyLocation,
    evidence: evidence.evidence || "No recent Discord message receive/send evidence found.",
    note: "No Discord message was sent automatically. Confirm manually by running hermes logs -f and messaging the bot."
  });
});

app.post("/api/gateway/start", (_req, res) => {
  if (gatewayProcess) {
    res.json({ ok: true, output: "Gateway foreground test is already running from this dashboard." });
    return;
  }
  gatewayProcess = spawn("wsl.exe", ["-e", "bash", "-lc", "source ~/.bashrc >/dev/null 2>&1; hermes gateway"], {
    windowsHide: true,
    stdio: ["ignore", "pipe", "pipe"]
  });
  let recent = "";
  gatewayProcess.stdout.on("data", (chunk) => { recent = redact((recent + chunk.toString()).slice(-8000)); });
  gatewayProcess.stderr.on("data", (chunk) => { recent = redact((recent + chunk.toString()).slice(-8000)); });
  gatewayProcess.on("exit", () => { gatewayProcess = null; });
  setTimeout(() => res.json({ ok: true, output: recent || "Gateway foreground test started." }), 1500);
});

app.post("/api/gateway/stop", (_req, res) => {
  if (!gatewayProcess) {
    res.json({ ok: true, output: "No dashboard-started gateway process is running." });
    return;
  }
  gatewayProcess.kill();
  gatewayProcess = null;
  res.json({ ok: true, output: "Stopped the gateway process started by this dashboard." });
});

app.get("/api/audit-report", (_req, res) => {
  res.type("text/plain").send(redact(fs.readFileSync(path.join(auditRoot, "audit-report.md"), "utf8")));
});

app.post("/api/dashboard/stop", (_req, res) => {
  res.json({ ok: true, output: "Dashboard stopping." });
  setTimeout(() => process.exit(0), 250);
});

app.listen(port, "127.0.0.1", () => {
  console.log(`Hermes dashboard listening on http://127.0.0.1:${port}`);
});
