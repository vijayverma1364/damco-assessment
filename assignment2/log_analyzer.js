const fs = require("fs");
const path = require("path");
const readline = require("readline");
const express = require("express");

const IP_REGEX = /\b(?:\d{1,3}\.){3}\d{1,3}\b/;

function parseTimestamp(line, timeFormat) {
  if (timeFormat) {
    const candidate = line.slice(0, 40).trim();
    // If you need a custom format, provide timeFormat that matches the candidate exactly.
    // Keep it simple: use Date parsing fallback if custom parsing fails.
    const parsed = tryStrptime(candidate, timeFormat);
    if (parsed) return parsed;
  }

  // Common timestamp patterns in logs.
  // We only try to parse a prefix of the line to avoid false matches later.
  const candidates = [line.slice(0, 19), line.slice(0, 20), line.slice(0, 26)].map((s) =>
    s.trim()
  );

  const formats = [
    "YYYY-MM-DD HH:mm:ss",
    "YYYY-MM-DDTHH:mm:ss",
    "YYYY/MM/DD HH:mm:ss",
    "DD/MMM/YYYY:HH:mm:ss",
    "MMM DD HH:mm:ss",
  ];

  for (const cand of candidates) {
    for (const fmt of formats) {
      const parsed = tryStrptime(cand, fmt);
      if (parsed) return parsed;
    }
  }

  return null;
}

function tryStrptime(str, fmt) {
  // Minimal strptime-like parser for only the few patterns we declared above.
  // Returns a Date or null.
  try {
    if (fmt === "YYYY-MM-DD HH:mm:ss") {
      // 2026-03-23 12:34:56
      const m = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})/.exec(str);
      if (!m) return null;
      const [, Y, M, D, h, min, s] = m;
      return new Date(Date.UTC(Number(Y), Number(M) - 1, Number(D), Number(h), Number(min), Number(s)));
    }
    if (fmt === "YYYY-MM-DDTHH:mm:ss") {
      // 2026-03-23T12:34:56
      const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})/.exec(str);
      if (!m) return null;
      const [, Y, M, D, h, min, s] = m;
      return new Date(Date.UTC(Number(Y), Number(M) - 1, Number(D), Number(h), Number(min), Number(s)));
    }
    if (fmt === "YYYY/MM/DD HH:mm:ss") {
      // 2026/03/23 12:34:56
      const m = /^(\d{4})\/(\d{2})\/(\d{2}) (\d{2}):(\d{2}):(\d{2})/.exec(str);
      if (!m) return null;
      const [, Y, M, D, h, min, s] = m;
      return new Date(Date.UTC(Number(Y), Number(M) - 1, Number(D), Number(h), Number(min), Number(s)));
    }
    if (fmt === "DD/MMM/YYYY:HH:mm:ss") {
      // 23/Mar/2026:12:34:56
      const m = /^(\d{2})\/([A-Za-z]{3})\/(\d{4}):(\d{2}):(\d{2}):(\d{2})/.exec(str);
      if (!m) return null;
      const [, D, mon, Y, h, min, s] = m;
      const monthIndex = monthToIndex(mon);
      if (monthIndex === null) return null;
      return new Date(Date.UTC(Number(Y), monthIndex, Number(D), Number(h), Number(min), Number(s)));
    }
    if (fmt === "MMM DD HH:mm:ss") {
      // Mar 23 12:34:56 (year assumed current)
      const m = /^([A-Za-z]{3}) (\d{2}) (\d{2}):(\d{2}):(\d{2})/.exec(str);
      if (!m) return null;
      const [, mon, D, h, min, s] = m;
      const monthIndex = monthToIndex(mon);
      if (monthIndex === null) return null;
      const year = new Date().getUTCFullYear();
      return new Date(Date.UTC(year, monthIndex, Number(D), Number(h), Number(min), Number(s)));
    }
  } catch (e) {
    return null;
  }
  return null;
}

function monthToIndex(mon) {
  const map = {
    Jan: 0,
    Feb: 1,
    Mar: 2,
    Apr: 3,
    May: 4,
    Jun: 5,
    Jul: 6,
    Aug: 7,
    Sep: 8,
    Oct: 9,
    Nov: 10,
    Dec: 11,
  };
  return map[mon] !== undefined ? map[mon] : null;
}

function isFailedLogin(line) {
  const lower = line.toLowerCase();
  if ((lower.includes("failed") && lower.includes("login")) || lower.includes("failed login")) {
    return true;
  }
  if (lower.includes("invalid credentials")) return true;
  if (lower.includes("invalid password")) return true;
  return false;
}

function extractIP(line) {
  const m = IP_REGEX.exec(line);
  return m ? m[0] : null;
}

function computeAlerts(events, windowMinutes, threshold) {
  // events: ip -> [Date, Date, ...]
  const windowMs = windowMinutes * 60 * 1000;
  const alerts = [];

  for (const [ip, times] of Object.entries(events)) {
    if (!times || times.length <= threshold) continue;

    const sorted = times.slice().sort((a, b) => a - b);

    // Two-pointer sliding window on sorted timestamps.
    let start = 0;
    let best = { count: 0, startIndex: 0, endIndex: 0 };

    for (let end = 0; end < sorted.length; end++) {
      while (sorted[end] - sorted[start] > windowMs) {
        start += 1;
      }
      const count = end - start + 1;
      if (count > best.count) {
        best = { count, startIndex: start, endIndex: end };
      }
    }

    if (best.count > threshold) {
      const suspiciousTimes = sorted.slice(best.startIndex, best.endIndex + 1);
      alerts.push({
        ip,
        failed_attempts_within_10_minutes: best.count,
        timestamps: suspiciousTimes.map((d) => d.toISOString()),
        total_failed_attempts: sorted.length,
      });
    }
  }

  alerts.sort((a, b) => b.failed_attempts_within_10_minutes - a.failed_attempts_within_10_minutes);
  return alerts;
}

async function analyzeFile(inputPath, timeFormat, windowMinutes, threshold) {
  const absolute = path.resolve(inputPath);
  const events = Object.create(null);

  const stream = fs.createReadStream(absolute, { encoding: "utf8" });
  const rl = readline.createInterface({ input: stream, crlfDelay: Infinity });

  for await (const line of rl) {
    if (!isFailedLogin(line)) continue;
    const ip = extractIP(line);
    if (!ip) continue;

    const ts = parseTimestamp(line, timeFormat);
    if (!ts) continue;

    if (!events[ip]) events[ip] = [];
    events[ip].push(ts);
  }

  return computeAlerts(events, windowMinutes, threshold);
}

function printAlerts(alerts) {
  if (!alerts.length) {
    console.log("No suspicious IPs found.");
    return;
  }

  console.log("Suspicious IPs (more than 5 failed logins within 10 minutes):");
  alerts.forEach((a, idx) => {
    console.log(`${idx + 1}. ${a.ip}`);
    console.log(`   Failed attempts within window: ${a.failed_attempts_within_10_minutes}`);
    console.log(`   Total failed attempts: ${a.total_failed_attempts}`);
    console.log(`   Timestamps:`);
    for (const ts of a.timestamps) {
      console.log(`   - ${ts}`);
    }
  });
}

function serveAlerts(alerts, port) {
  const app = express();
  app.get("/alerts", (req, res) => {
    res.json({ alerts });
  });
  app.listen(port, () => {
    console.log(`Log analyzer alerts server running on port ${port}. Try GET /alerts`);
  });
}

async function main() {
  const args = process.argv.slice(2);
  function readArg(name, defaultValue = undefined) {
    const idx = args.indexOf(name);
    if (idx === -1) return defaultValue;
    return args[idx + 1];
  }

  const input = readArg("--input");
  if (!input) {
    console.error("Missing required argument: --input path/to/sample_server_log.txt");
    process.exit(1);
  }

  const timeFormat = readArg("--time-format", null);
  const windowMinutes = Number(readArg("--window-minutes", "10"));
  const threshold = Number(readArg("--threshold", "5"));
  const serve = args.includes("--serve");
  const port = Number(readArg("--port", "8000"));

  const alerts = await analyzeFile(input, timeFormat, windowMinutes, threshold);
  printAlerts(alerts);
  if (serve) serveAlerts(alerts, port);
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error("Failed to analyze log:", err);
  process.exit(1);
});

