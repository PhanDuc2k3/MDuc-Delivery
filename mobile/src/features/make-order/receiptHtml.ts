import { getBarcodeRuns, getReceiptSections, type OrderReceipt, receiptNotice } from './orderReceipt';

function escapeHtml(value: string) {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function renderReceiptHtml(receipt: OrderReceipt) {
  const quietZone = 10;
  const barHeight = 52;
  let offset = quietZone;
  const path = getBarcodeRuns(receipt.id).map(({ dark, width }) => {
    const bar = dark ? `M${offset} 0h${width}v${barHeight}h-${width}Z` : '';
    offset += width;
    return bar;
  }).join('');
  const barcode = `<svg class="barcode" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"
    viewBox="0 0 ${offset + quietZone} ${barHeight}" preserveAspectRatio="none">
    <path fill="#000" d="${path}"/>
  </svg>`;
  const sections = getReceiptSections(receipt).map(({ title, rows }) => `
    <section>
      <h2>${escapeHtml(title)}</h2>
      <dl>${rows.map(({ label, value }) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`).join('')}</dl>
    </section>`).join('');

  return `<!doctype html>
  <html lang="vi">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Biên nhận điện tử MDucDelivery</title>
    <style>
      @page { margin: 16mm; }
      * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      body { margin: 0; color: #142621; font: 13px/1.4 sans-serif; }
      main { max-width: 660px; margin: 0 auto; }
      header { text-align: center; border-bottom: 1px solid #dbe5e2; margin-bottom: 12px; padding-bottom: 9px; }
      h1 { font-size: 22px; margin: 4px 0 9px; }
      .brand, h2 { color: #007d6d; font-weight: bold; }
      .barcode { display: block; width: 100%; max-width: 520px; height: 52px; margin: 0 auto; }
      .reference { font-size: 12px; margin: 4px 0 0; letter-spacing: 2px; }
      section { border: 1px solid #dbe5e2; border-radius: 8px; padding: 8px 12px; margin-bottom: 7px; break-inside: avoid; }
      h2 { font-size: 13px; margin: 0 0 4px; }
      dl { margin: 0; }
      dl div { display: flex; justify-content: space-between; gap: 14px; padding: 2px 0; }
      dt { flex: 0 0 29%; color: #536763; }
      dd { text-align: right; flex: 1; min-width: 0; overflow-wrap: anywhere; margin: 0; }
      footer { color: #536763; margin-top: 8px; }
    </style>
  </head>
  <body>
    <main>
      <header><div class="brand">MDucDelivery</div><h1>Biên nhận điện tử</h1>
        ${barcode}<p class="reference">${escapeHtml(receipt.id)}</p>
      </header>
      ${sections}
      <footer>${receiptNotice}</footer>
    </main>
  </body>
  </html>`;
}
