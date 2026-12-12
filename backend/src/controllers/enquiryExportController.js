const pool = require('../config/db');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

function parseDateOnly(value, label) {
  const v = String(value || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) throw ApiError.badRequest(label + ' must be in YYYY-MM-DD format');
  const d = new Date(v + 'T00:00:00');
  if (Number.isNaN(d.getTime())) throw ApiError.badRequest(label + ' is invalid');
  return v;
}

function formatDate(value) {
  if (!value) return '-';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleString('en-IN', { year: 'numeric', month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit' });
}

function actionText(status) {
  const map = {
    pending: 'Pending review',
    approved: 'Approved (position reserved)',
    rejected: 'Rejected',
    booked: 'Booked / confirmed',
  };
  return map[status] || String(status || '-');
}

function money(value) {
  const n = Number(value || 0);
  return Number.isFinite(n) ? n : 0;
}

async function fetchEnquiries({ from, to, all, status, type, search }) {
  const where = [];
  const params = [];

  if (!all) {
    if (!from || !to) throw ApiError.badRequest('From Date and To Date are required unless exporting all enquiries');
    const fromDate = parseDateOnly(from, 'From Date');
    const toDate = parseDateOnly(to, 'To Date');
    if (fromDate > toDate) throw ApiError.badRequest('From Date cannot be later than To Date');
    where.push('e.created_at >= ?');
    params.push(fromDate + ' 00:00:00');
    where.push('e.created_at <= ?');
    params.push(toDate + ' 23:59:59');
  }

  if (status && ['pending', 'approved', 'rejected', 'booked'].includes(String(status))) {
    where.push('e.status = ?');
    params.push(String(status));
  }
  if (type && ['book_chapter', 'research_paper'].includes(String(type))) {
    where.push('e.publication_type = ?');
    params.push(String(type));
  }
  if (search && String(search).trim()) {
    where.push('(e.enquiry_code LIKE ? OR e.full_name LIKE ? OR e.email LIKE ? OR e.mobile LIKE ? OR e.title_snapshot LIKE ?)');
    const term = '%' + String(search).trim() + '%';
    params.push(term, term, term, term, term);
  }

  const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';
  const [rows] = await pool.query(
    'SELECT e.id, e.enquiry_code, e.created_at, e.full_name, e.email, e.mobile, e.college, ' +
    'e.additional_requirements, e.title_snapshot, e.publication_type, e.position_label, ' +
    'e.price_at_enquiry, e.status ' +
    'FROM client_enquiries e ' + whereSql + ' ORDER BY e.created_at DESC, e.id DESC',
    params
  );
  return rows;
}

function normalizeRows(rows) {
  return rows.map((r) => ({
    enquiryId: r.enquiry_code || ('#' + r.id),
    date: formatDate(r.created_at),
    client: r.full_name || '-',
    email: r.email || '-',
    mobile: r.mobile || '-',
    college: r.college || '-',
    enquiry: r.additional_requirements || '-',
    publication: r.title_snapshot || '-',
    position: r.position_label || '-',
    price: money(r.price_at_enquiry),
    status: r.status || '-',
    actions: actionText(r.status),
  }));
}

function safeFilenamePart(value) {
  return String(value || '').replace(/[^0-9A-Za-z-]/g, '_');
}

function buildFilename(ext, meta) {
  const stamp = new Date().toISOString().slice(0, 10);
  if (meta.all || !meta.from || !meta.to) return 'client-enquiries-all-' + stamp + '.' + ext;
  return 'client-enquiries-' + safeFilenamePart(meta.from) + '-to-' + safeFilenamePart(meta.to) + '.' + ext;
}

async function sendXlsx(res, rows, meta) {
  const ExcelJS = require('exceljs');
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Author Position Admin';
  wb.created = new Date();
  const ws = wb.addWorksheet('Client Enquiries', { views: [{ state: 'frozen', ySplit: 5 }] });

  const columns = [
    { header: 'Enquiry ID', key: 'enquiryId', width: 20 },
    { header: 'Date', key: 'date', width: 22 },
    { header: 'Client', key: 'client', width: 24 },
    { header: 'Email', key: 'email', width: 28 },
    { header: 'Mobile', key: 'mobile', width: 18 },
    { header: 'College', key: 'college', width: 28 },
    { header: 'Enquiry', key: 'enquiry', width: 36 },
    { header: 'Publication', key: 'publication', width: 42 },
    { header: 'Position', key: 'position', width: 16 },
    { header: 'Price', key: 'price', width: 14 },
    { header: 'Status', key: 'status', width: 14 },
    { header: 'Actions', key: 'actions', width: 28 },
  ];

  ws.mergeCells('A1:L1');
  ws.getCell('A1').value = 'CLIENT ENQUIRY REPORT';
  ws.getCell('A1').font = { bold: true, size: 16, color: { argb: 'FF111111' } };
  ws.getCell('A1').alignment = { vertical: 'middle', horizontal: 'left' };
  ws.getRow(1).height = 24;

  ws.mergeCells('A2:L2');
  ws.getCell('A2').value = 'Date range: ' + meta.rangeLabel;
  ws.getCell('A2').font = { size: 11, color: { argb: 'FF444444' } };

  ws.mergeCells('A3:L3');
  ws.getCell('A3').value = 'Total enquiries: ' + rows.length + '    Generated: ' + formatDate(new Date());
  ws.getCell('A3').font = { size: 11, color: { argb: 'FF444444' } };
  ws.addRow([]);

  const headerRow = ws.addRow(columns.map((c) => c.header));
  headerRow.height = 20;
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF47721' } };
    cell.alignment = { vertical: 'middle', horizontal: 'left' };
    cell.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
  });

  ws.columns = columns.map((c) => ({ key: c.key, width: c.width }));
  const actualHeader = ws.getRow(5);
  columns.forEach((c, i) => { actualHeader.getCell(i + 1).value = c.header; });

  rows.forEach((r) => {
    const row = ws.addRow(r);
    row.eachCell((cell, colNumber) => {
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFE5E0D8' } },
        left: { style: 'thin', color: { argb: 'FFE5E0D8' } },
        bottom: { style: 'thin', color: { argb: 'FFE5E0D8' } },
        right: { style: 'thin', color: { argb: 'FFE5E0D8' } },
      };
      cell.alignment = { vertical: 'top', horizontal: 'left', wrapText: true };
      if (colNumber === 10) {
        cell.numFmt = '"Rs." #,##0.00';
        cell.alignment = { vertical: 'top', horizontal: 'right' };
      }
    });
  });

  ws.autoFilter = { from: { row: 5, column: 1 }, to: { row: 5, column: columns.length } };

  const filename = buildFilename('xlsx', meta);
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename="' + filename + '"');
  await wb.xlsx.write(res);
  res.end();
}

function drawPdfTable(doc, rows, meta) {
  const columns = [
    { key: 'enquiryId', label: 'Enquiry ID', width: 55 },
    { key: 'date', label: 'Date', width: 62 },
    { key: 'client', label: 'Client', width: 60 },
    { key: 'email', label: 'Email', width: 78 },
    { key: 'mobile', label: 'Mobile', width: 55 },
    { key: 'college', label: 'College', width: 65 },
    { key: 'enquiry', label: 'Enquiry', width: 70 },
    { key: 'publication', label: 'Publication', width: 85 },
    { key: 'position', label: 'Position', width: 45 },
    { key: 'price', label: 'Price', width: 45 },
    { key: 'status', label: 'Status', width: 45 },
    { key: 'actions', label: 'Actions', width: 70 },
  ];
  const startX = doc.page.margins.left;
  const pageWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;
  const total = columns.reduce((s, c) => s + c.width, 0);
  const scale = pageWidth / total;
  columns.forEach((c) => { c.width = Math.floor(c.width * scale); });
  const drift = pageWidth - columns.reduce((s, c) => s + c.width, 0);
  columns[columns.length - 1].width += drift;

  const drawHeader = () => {
    const y = doc.y;
    const h = 18;
    let x = startX;
    doc.save();
    doc.font('Helvetica-Bold').fontSize(7);
    columns.forEach((c) => {
      doc.rect(x, y, c.width, h).fillAndStroke('#F47721', '#D9D2C8');
      doc.fillColor('#FFFFFF').text(c.label, x + 2, y + 5, { width: c.width - 4, height: h - 4, ellipsis: true });
      x += c.width;
    });
    doc.restore();
    doc.y = y + h;
  };

  doc.font('Helvetica-Bold').fontSize(18).fillColor('#111111').text('CLIENT ENQUIRY REPORT', { align: 'left' });
  doc.moveDown(0.3);
  doc.font('Helvetica').fontSize(9).fillColor('#444444');
  doc.text('Selected date range: ' + meta.rangeLabel);
  doc.text('Total number of enquiries: ' + rows.length);
  doc.text('Generated: ' + formatDate(new Date()));
  doc.moveDown(0.6);

  drawHeader();

  rows.forEach((r, idx) => {
    doc.font('Helvetica').fontSize(7).fillColor('#171717');
    const values = columns.map((c) => {
      if (c.key === 'price') return 'Rs. ' + Number(r.price || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      return String(r[c.key] == null || r[c.key] === '' ? '-' : r[c.key]);
    });
    const paddingY = 4;
    const heights = values.map((v, i) => doc.heightOfString(v, { width: columns[i].width - 4 }));
    const rowH = Math.max(16, Math.ceil(Math.max.apply(null, heights)) + paddingY * 2);

    const bottom = doc.page.height - doc.page.margins.bottom;
    if (doc.y + rowH > bottom) {
      doc.addPage();
      drawHeader();
    }

    const y = doc.y;
    let x = startX;
    const bg = idx % 2 === 0 ? '#FFFFFF' : '#FBF8F3';
    values.forEach((v, i) => {
      doc.save();
      doc.rect(x, y, columns[i].width, rowH).fillAndStroke(bg, '#E5E0D8');
      doc.fillColor('#171717').font('Helvetica').fontSize(7).text(v, x + 2, y + paddingY, {
        width: columns[i].width - 4,
        height: rowH - paddingY * 2,
      });
      doc.restore();
      x += columns[i].width;
    });
    doc.y = y + rowH;
  });

  if (rows.length === 0) {
    doc.moveDown(1);
    doc.font('Helvetica').fontSize(10).fillColor('#666666').text('No enquiries found for the selected filters.', { align: 'left' });
  }
}

async function sendPdf(res, rows, meta) {
  const PDFDocument = require('pdfkit');
  const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 24, bufferPages: true });
  const filename = buildFilename('pdf', meta);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="' + filename + '"');
  doc.pipe(res);
  drawPdfTable(doc, rows, meta);

  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    doc.font('Helvetica').fontSize(8).fillColor('#666666').text(
      'Page ' + (i + 1) + ' of ' + range.count,
      doc.page.margins.left,
      doc.page.height - doc.page.margins.bottom + 6,
      { width: doc.page.width - doc.page.margins.left - doc.page.margins.right, align: 'right' }
    );
  }
  doc.end();
}

const exportEnquiries = asyncHandler(async (req, res) => {
  const format = String(req.query.format || '').toLowerCase().trim();
  if (!['xlsx', 'pdf'].includes(format)) throw ApiError.badRequest('Export format must be xlsx or pdf');

  const all = String(req.query.all || '') === '1' || String(req.query.all || '').toLowerCase() === 'true';
  const from = String(req.query.from || '').trim();
  const to = String(req.query.to || '').trim();
  const status = String(req.query.status || 'all').trim();
  const type = String(req.query.type || 'all').trim();
  const search = String(req.query.search || '').trim();

  const raw = await fetchEnquiries({ from, to, all, status, type, search });
  if (!raw.length) {
    throw ApiError.notFound('No enquiries found for the selected date range/filters');
  }

  const rows = normalizeRows(raw);
  const rangeLabel = all ? 'All enquiries' : (from + ' to ' + to);
  const meta = { from, to, all, rangeLabel };

  if (format === 'xlsx') return sendXlsx(res, rows, meta);
  return sendPdf(res, rows, meta);
});

module.exports = { exportEnquiries };
