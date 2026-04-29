'use strict';

const express = require('express');
const { generatePdf } = require('./pdf-generator');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '5mb' }));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.post('/generate-pdf', async (req, res) => {
  const { title, columns, rows, summary } = req.body || {};

  if (!title || typeof title !== 'string')
    return res.status(400).json({ error: 'title is required and must be a string' });
  if (!Array.isArray(columns) || columns.length === 0)
    return res.status(400).json({ error: 'columns must be a non-empty array' });
  if (!Array.isArray(rows))
    return res.status(400).json({ error: 'rows must be an array' });
  if (!summary || typeof summary !== 'string')
    return res.status(400).json({ error: 'summary is required and must be a string' });

  try {
    const pdfBuffer = await generatePdf({ title, columns, rows, summary });
    const filename = `report-${Date.now()}.pdf`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(pdfBuffer);
  } catch (err) {
    console.error('PDF generation failed:', err);
    res.status(500).json({ error: 'PDF generation failed', detail: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`PDF Report Generator listening on http://localhost:${PORT}`);
  console.log(`  POST /generate-pdf  — generate and download a PDF`);
  console.log(`  GET  /health        — health check`);
});
