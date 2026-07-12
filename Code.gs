/**
 * ============================================================
 * ORGANIZATION BUSINESS INTELLIGENCE DASHBOARD
 * Form Evaluasi — Backend (Google Apps Script)
 * ============================================================
 *
 * Cara deploy:
 * 1. Buka https://script.google.com → New Project
 * 2. Hapus kode default, paste seluruh isi file ini
 * 3. (Opsional) Ganti SPREADSHEET_ID dengan ID spreadsheet Anda.
 *    Jika dibiarkan kosong, akan dibuat spreadsheet baru otomatis.
 * 4. Klik Deploy → New deployment
 *      Type        : Web app
 *      Execute as  : Me
 *      Who has access: Anyone
 * 5. Salin Web App URL yang muncul
 * 6. Paste URL tersebut ke variabel APPS_SCRIPT_URL di file script.js
 * ============================================================
 */

// Kosongkan untuk auto-create spreadsheet baru
var SPREADSHEET_ID = '';
var SHEET_NAME = 'Evaluasi';

// Urutan kolom spreadsheet (sesuai brief)
var COLUMNS = [
  'Tanggal',
  'Nama',
  'Status',
  'Tampilan Dashboard',
  'Kemudahan Penggunaan',
  'Kemudahan Navigasi',
  'Visualisasi Data',
  'Performa Dashboard',
  'Kualitas Informasi',
  'Dukungan Terhadap Analisis',
  'Kepuasan Keseluruhan',
  'Hal yang Disukai',
  'Saran Perbaikan'
];

/**
 * Fungsi utama untuk menerima POST dari form HTML.
 * Body request berupa JSON string.
 */
function doPost(e) {
  try {
    var payload = {};
    if (e && e.postData && e.postData.contents) {
      payload = JSON.parse(e.postData.contents);
    }

    var sheet = getSheet();
    appendRow(sheet, payload);

    return jsonOut({ status: 'ok', message: 'Penilaian berhasil dikirim.' });
  } catch (err) {
    return jsonOut({ status: 'error', message: String(err) });
  }
}

/**
 * Untuk testing GET (akses URL di browser).
 */
function doGet() {
  return jsonOut({ status: 'ok', message: 'Form Evaluasi backend aktif.' });
}

/**
 * Ambil (atau buat) sheet target.
 */
function getSheet() {
  var ss;
  if (SPREADSHEET_ID && SPREADSHEET_ID.length > 0) {
    ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  } else {
    // Buat spreadsheet baru sekali saja, simpan ID di Script Properties
    var props = PropertiesService.getScriptProperties();
    var savedId = props.getProperty('SPREADSHEET_ID');
    if (savedId) {
      ss = SpreadsheetApp.openById(savedId);
    } else {
      ss = SpreadsheetApp.create('Database - Form Evaluasi BI Dashboard');
      props.setProperty('SPREADSHEET_ID', ss.getId());
    }
  }

  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(COLUMNS);
    formatHeader(sheet);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

/**
 * Format baris header.
 */
function formatHeader(sheet) {
  var range = sheet.getRange(1, 1, 1, COLUMNS.length);
  range.setFontWeight('bold')
       .setBackground('#0F172A')
       .setFontColor('#F8FAFC')
       .setHorizontalAlignment('center')
       .setVerticalAlignment('middle');
  sheet.autoResizeColumns(1, COLUMNS.length);
}

/**
 * Tambahkan baris data baru.
 */
function appendRow(sheet, p) {
  var row = [
    new Date(),                                    // Tanggal
    p.nama || '',                                  // Nama
    p.status || '',                                // Status
    p.tampilan || 0,                               // Tampilan Dashboard
    p.kemudahan_penggunaan || 0,                   // Kemudahan Penggunaan
    p.kemudahan_navigasi || 0,                     // Kemudahan Navigasi
    p.visualisasi || 0,                            // Visualisasi Data
    p.performa || 0,                               // Performa Dashboard
    p.kualitas_informasi || 0,                     // Kualitas Informasi
    p.dukungan_analisis || 0,                      // Dukungan Terhadap Analisis
    p.kepuasan || 0,                               // Kepuasan Keseluruhan
    p.suka || '',                                  // Hal yang Disukai
    p.saran || ''                                  // Saran Perbaikan
  ];
  sheet.appendRow(row);

  // Format kolom Tanggal agar terbaca
  var lastRow = sheet.getLastRow();
  sheet.getRange(lastRow, 1).setNumberFormat('dd/MM/yyyy HH:mm:ss');
}

/**
 * Helper: kembalikan JSON response dengan CORS-friendly headers.
 */
function jsonOut(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Utility: reset header (jalankan manual jika perlu).
 */
function resetHeader() {
  var sheet = getSheet();
  sheet.clear();
  sheet.appendRow(COLUMNS);
  formatHeader(sheet);
  sheet.setFrozenRows(1);
}
