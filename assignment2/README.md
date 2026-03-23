# Assignment 2 - Log Analyzer (Node.js)

This analyzer detects suspicious login activity:
- IPs with **more than 5 failed login attempts within a 10 minute window**.
- Outputs suspicious IPs, timestamps, and counts.

## Run
From `basic-api-master/`:
```bash
node assignment2/log_analyzer.js --input path/to/sample_server_log.txt
```

## Optional REST endpoint
Start a simple JSON server:
```bash
node assignment2/log_analyzer.js --input path/to/sample_server_log.txt --serve --port 8000
```

Then fetch:
```bash
curl http://localhost:8000/alerts
```

