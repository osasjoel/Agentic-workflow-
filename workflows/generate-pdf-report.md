# Workflow: Generate PDF Report

## Purpose
Generate a professional A4 PDF from structured JSON data using the
Node.js + Puppeteer tool at `tools/pdf-report/`.

---

## Prerequisites
- Node.js v18 or later (`node --version`)
- npm available in PATH
- ~500 MB free disk space (Chromium downloads on first install)

---

## Steps

### Step 1 — Install dependencies (first time only)

```bash
cd "tools/pdf-report"
npm install
```

Puppeteer will automatically download a bundled Chromium binary (~170 MB).
This only runs once; subsequent starts skip the download.

### Step 2 — Start the server

```bash
node server.js
```

Expected output:
```
PDF Report Generator listening on http://localhost:3000
  POST /generate-pdf  — generate and download a PDF
  GET  /health        — health check
```

To use a different port: `PORT=3001 node server.js` (bash) or `set PORT=3001 && node server.js` (Windows CMD).

### Step 3 — Send a PDF request

#### curl (bash / Git Bash)
```bash
curl -X POST http://localhost:3000/generate-pdf \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Monthly Sales Report",
    "columns": ["Product", "Units Sold", "Revenue"],
    "rows": [
      ["Widget A", 120, "$1,200"],
      ["Widget B", 85, "$850"],
      ["Widget C", 200, "$4,000"]
    ],
    "summary": "Total revenue for April 2026: $6,050 across 3 product lines. Widget C was the top performer."
  }' \
  --output report.pdf
```

#### PowerShell
```powershell
$body = @{
  title   = "Monthly Sales Report"
  columns = @("Product", "Units Sold", "Revenue")
  rows    = @(@("Widget A", 120, "$1,200"), @("Widget B", 85, "$850"))
  summary = "Total revenue: $2,050"
} | ConvertTo-Json -Depth 5

Invoke-RestMethod -Method Post `
  -Uri "http://localhost:3000/generate-pdf" `
  -ContentType "application/json" `
  -Body $body `
  -OutFile "report.pdf"
```

### Step 4 — Verify health
```bash
curl http://localhost:3000/health
# {"status":"ok","timestamp":"2026-04-29T..."}
```

### Step 5 — Stop the server
`Ctrl+C` in the terminal running `server.js`.

---

## JSON Input Schema

| Field | Type | Required | Description |
|---|---|---|---|
| `title` | string | Yes | Report heading shown in the PDF header |
| `columns` | string[] | Yes | Column header labels (non-empty) |
| `rows` | any[][] | Yes | Table data rows; each sub-array maps to one row |
| `summary` | string | Yes | Paragraph shown in the Summary section |

Cell values in `rows` may be strings, numbers, or booleans — all are
converted to strings automatically.

---

## Error Responses

| Status | Meaning |
|---|---|
| 400 | Validation error — check the JSON shape matches the schema |
| 500 | Puppeteer error — re-run `npm install`; check Node version is ≥ 18 |

---

## Outputs
The PDF is streamed directly as the HTTP response with header:
```
Content-Disposition: attachment; filename="report-<timestamp>.pdf"
```
Save it with `--output` (curl) or `-OutFile` (PowerShell).

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| `npm install` very slow | Add `node_modules/` to Windows Defender exclusion list |
| Port 3000 already in use | Use `PORT=3001 node server.js` |
| PDF has no background colors | Ensure `printBackground: true` is set (already configured) |
| Chromium download interrupted | Delete `node_modules/puppeteer/.local-chromium/` and re-run `npm install` |
