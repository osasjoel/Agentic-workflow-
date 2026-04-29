'use strict';

const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const templateHtml = fs.readFileSync(path.join(__dirname, 'template.html'), 'utf8');

function escape(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatSummary(text) {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  const isList = lines.length > 1 && lines.every(l => /^[-*•]/.test(l));
  if (isList) {
    const items = lines
      .map(l => `<li>${escape(l.replace(/^[-*•]\s*/, ''))}</li>`)
      .join('');
    return `<ul>${items}</ul>`;
  }
  return lines.map(escape).join('<br>');
}

async function generatePdf({ title, columns, rows, summary }) {
  const date = new Date().toLocaleDateString('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric'
  });

  const headers = columns.map(c => `<th>${escape(c)}</th>`).join('');
  const bodyRows = rows.map(row =>
    `<tr>${row.map(cell => `<td>${escape(cell)}</td>`).join('')}</tr>`
  ).join('\n');

  const html = templateHtml
    .replace('{{TITLE}}', escape(title))
    .replace('{{GENERATED_DATE}}', date)
    .replace('{{TABLE_HEADERS}}', headers)
    .replace('{{TABLE_ROWS}}', bodyRows)
    .replace('{{SUMMARY}}', formatSummary(summary));

  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });
    const pdfBytes = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '1cm', right: '1cm', bottom: '1cm', left: '1cm' }
    });
    return Buffer.from(pdfBytes);
  } finally {
    await browser.close();
  }
}

module.exports = { generatePdf };
