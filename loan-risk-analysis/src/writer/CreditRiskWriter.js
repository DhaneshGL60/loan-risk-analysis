// writer/CreditRiskWriter.js
// Replaces CreditRiskItemWriter.java (JpaItemWriter) + CreditRiskFileWriter.java (FlatFileItemWriter)
// Uses Sequelize bulk insert for DB and csv-stringify for CSV file output

const fs = require('fs');
const path = require('path');
const { stringify } = require('csv-stringify');
const CreditRiskDataRepository = require('../repository/CreditRiskDataRepository');

const CSV_HEADERS = [
  'customerId', 'customerName', 'creditScore', 'income',
  'debtToIncomeRatio', 'paymentHistory', 'riskCategory',
];

const CSV_HEADER_ROW = CSV_HEADERS.join(',');
const FOOTER = 'End of file';

/**
 * Ensure the output directory and file exist / are reset.
 * Mirrors CreditRiskFileWriter.setupWriter()
 */
function setupOutputFile(outputFilePath) {
  const outputDir = path.dirname(outputFilePath);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
    console.log('Directory created:', outputDir);
  }
  if (fs.existsSync(outputFilePath)) {
    fs.unlinkSync(outputFilePath);
    console.log('Existing file deleted:', outputFilePath);
  }
  console.log('Output file configured at:', outputFilePath);
}

/**
 * Write a chunk of processed records to PostgreSQL.
 * Mirrors CreditRiskItemWriter (JpaItemWriter) behaviour.
 */
async function writeToDb(records) {
  await CreditRiskDataRepository.bulkSave(records);
}

/**
 * Write a chunk of processed records to the CSV output file.
 * Mirrors CreditRiskFileWriter (FlatFileItemWriter + BeanWrapperFieldExtractor).
 * @param {object[]} records
 * @param {string}   outputFilePath
 * @param {boolean}  isFirst - write header row on first chunk
 * @param {boolean}  isLast  - write footer on last chunk
 */
function writeToCsvFile(records, outputFilePath, isFirst, isLast) {
  return new Promise((resolve, reject) => {
    const rows = records.map(r => CSV_HEADERS.map(h => r[h] ?? ''));

    stringify(rows, {}, (err, output) => {
      if (err) return reject(err);

      let content = '';
      if (isFirst) content += CSV_HEADER_ROW + '\n';
      content += output;
      if (isLast) content += FOOTER + '\n';

      fs.appendFileSync(outputFilePath, content, 'utf8');
      resolve();
    });
  });
}

module.exports = { setupOutputFile, writeToDb, writeToCsvFile };
