// config/BatchConfig.js
// Replaces BatchConfig.java — orchestrates Read → Process → Write in chunks
// Mirrors: creditRiskAnalysisJob → creditRiskAnalysisStep → CompositeItemWriter(dbWriter + fileWriter)

const path = require('path');
const fs = require('fs');
const { readCsv } = require('../reader/CreditRiskItemReader');
const { process: processItem } = require('../processor/CreditRiskProcessor');
const { setupOutputFile, writeToDb, writeToCsvFile } = require('../writer/CreditRiskWriter');
const config = require('./appConfig');

const CHUNK_SIZE = config.batch.chunkSize; // mirrors chunk(10, transactionManager)

function getOutputFilePath() {
  return path.join(process.cwd(), 'output', 'credit-risk-results.csv');
}

/**
 * Run the full batch job for a given input CSV file path.
 * Returns { status, recordsRead, recordsWritten, error? }
 * Mirrors: creditRiskAnalysisJob → creditRiskAnalysisStep → listener hooks
 */
async function runJob(inputFilePath) {
  const outputFilePath = getOutputFilePath();

  // JobExecutionListener equivalent — beforeJob setup
  console.log('Starting job: creditRiskAnalysisJob');
  setupOutputFile(outputFilePath);

  let recordsRead = 0;
  let recordsWritten = 0;

  try {
    // StepExecutionListener.beforeStep
    console.log('Starting step: creditRiskAnalysisStep');

    // Reader — read all rows (FlatFileItemReader reads lazily; we load all then chunk)
    const allRows = await readCsv(inputFilePath);
    recordsRead = allRows.length;

    // Processor + CompositeWriter in chunks (mirrors chunk(10, transactionManager))
    const totalChunks = Math.ceil(allRows.length / CHUNK_SIZE);

    for (let i = 0; i < allRows.length; i += CHUNK_SIZE) {
      const chunk = allRows.slice(i, i + CHUNK_SIZE);
      const chunkIndex = Math.floor(i / CHUNK_SIZE);
      const isFirst = chunkIndex === 0;
      const isLast = chunkIndex === totalChunks - 1;

      // Process each item in chunk (ItemProcessor)
      const processed = chunk.map(processItem);

      // CompositeItemWriter: dbWriter then fileWriter
      await writeToDb(processed);
      await writeToCsvFile(processed, outputFilePath, isFirst, isLast);

      recordsWritten += processed.length;
    }

    // StepExecutionListener.afterStep
    console.log('Step completed: creditRiskAnalysisStep');
    console.log('Records read:', recordsRead);
    console.log('Records written:', recordsWritten);

    // JobExecutionListener.afterJob — check output file
    if (fs.existsSync(outputFilePath)) {
      const stats = fs.statSync(outputFilePath);
      console.log('Output file generated at:', outputFilePath);
      console.log('File size:', stats.size, 'bytes');
    } else {
      console.error('WARNING! The output file was not generated at:', outputFilePath);
    }

    console.log('Job completed with status: COMPLETED');
    return { status: 'COMPLETED', recordsRead, recordsWritten };

  } catch (err) {
    console.error('Job FAILED:', err.message);
    return { status: 'FAILED', recordsRead, recordsWritten, error: err.message };
  }
}

module.exports = { runJob, getOutputFilePath };
