const { google } = require('googleapis');
const path = require('path');

const auth = new google.auth.GoogleAuth({
  keyFile: path.join(__dirname, 'service-account.json'),
  scopes: ['https://www.googleapis.com/auth/spreadsheets']
});

const spreadsheetId = '1fHqv4fZyf9B4f0TXT4DNnOD7TSbesEdhwXlKphIElhE';

async function exportToGoogleSheets(rows) {
  const client = await auth.getClient();
  const sheets = google.sheets({ version: 'v4', auth: client });

  await sheets.spreadsheets.values.clear({
    spreadsheetId,
    range: 'Reports!A2:F'
  });

  const values = rows.map((row) => [
    row.queue_no || '',
    row.transaction_type || '',
    row.status || '',
    row.counter || '',
    row.created_at || '',
    row.served_at || ''
  ]);

  if (values.length > 0) {
    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: 'Reports!A2:F',
      valueInputOption: 'RAW',
      requestBody: {
        values
      }
    });
  }

  return `https://docs.google.com/spreadsheets/d/${spreadsheetId}`;
}

module.exports = { exportToGoogleSheets };