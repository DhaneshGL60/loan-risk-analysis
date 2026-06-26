// controller/CreditRiskController.js + controller/resolvers.js combined
// Replaces CreditRiskController.java (@RestController)
//
// REST routes kept EXACTLY as-is so index.html frontend works with zero changes:
//   POST /api/credit-risk/upload
//   GET  /api/credit-risk/results
//   GET  /api/credit-risk/results/download
//
// GraphQL resolvers expose the same data via /graphql for programmatic access.

const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const CreditRiskDataRepository = require('../repository/CreditRiskDataRepository');
const { runJob, getOutputFilePath } = require('../config/BatchConfig');

// ── Multer (multipart/form-data) — mirrors Spring's MultipartFile handling ─
const upload = multer({
  storage: multer.diskStorage({
    destination(req, file, cb) {
      // Mirror: Paths.get(projectDir, "src", "main", "resources", "input")
      const inputDir = path.join(process.cwd(), 'src', 'main', 'resources', 'input');
      fs.mkdirSync(inputDir, { recursive: true });
      cb(null, inputDir);
    },
    filename(req, file, cb) {
      cb(null, 'credit-risk-data.csv'); // always saved as credit-risk-data.csv
    },
  }),
  limits: { fileSize: 1024 * 1024 * 1024 }, // 1 GB — mirrors max-file-size: 1GB
});

// ── Express Router (REST) ──────────────────────────────────────────────────
const uploadRouter = express.Router();

/**
 * POST /api/credit-risk/upload
 * Mirrors: @PostMapping("/upload")
 */
uploadRouter.post('/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file || req.file.size === 0) {
      return res.status(400).json('File is empty');
    }

    const inputFilePath = req.file.path;

    const result = await runJob(inputFilePath);

    if (result.status === 'COMPLETED') {
      return res.status(200).json({
        status: 'success',
        message: 'File processed successfully',
        recordsProcessed: result.recordsWritten,
      });
    } else {
      return res.status(500).json({
        status: 'error',
        message: result.error || 'Job failed',
      });
    }
  } catch (err) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
});

/**
 * GET /api/credit-risk/results
 * Mirrors: @GetMapping("/results") → repository.findAll()
 */
uploadRouter.get('/results', async (req, res) => {
  try {
    const results = await CreditRiskDataRepository.findAll();
    // Sequelize returns model instances; convert to plain objects for JSON
    return res.status(200).json(results.map(r => r.get({ plain: true })));
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/credit-risk/results/download
 * Mirrors: @GetMapping("/results/download") → FileSystemResource
 */
uploadRouter.get('/results/download', (req, res) => {
  try {
    const csvPath = getOutputFilePath();

    if (!fs.existsSync(csvPath)) {
      return res.status(404).end();
    }

    res.setHeader('Content-Disposition', 'attachment; filename="credit-risk-results.csv"');
    res.setHeader('Content-Type', 'text/csv');
    fs.createReadStream(csvPath).pipe(res);
  } catch (err) {
    return res.status(500).end();
  }
});

// ── GraphQL Resolvers ──────────────────────────────────────────────────────
// Each resolver mirrors a @Query method in CreditRiskDataRepository

const resolvers = {
  // mirrors findAll()
  async creditRiskResults() {
    const rows = await CreditRiskDataRepository.findAll();
    return rows.map(r => r.get({ plain: true }));
  },

  // mirrors findAllOrderByIdDesc()
  async creditRiskResultsDesc() {
    const rows = await CreditRiskDataRepository.findAllOrderByIdDesc();
    return rows.map(r => r.get({ plain: true }));
  },

  // mirrors findByRiskCategory(@Param riskCategory)
  async creditRiskByCategory({ riskCategory }) {
    const rows = await CreditRiskDataRepository.findByRiskCategory(riskCategory);
    return rows.map(r => r.get({ plain: true }));
  },

  // mirrors getRiskCategorySummary()
  async riskCategorySummary() {
    const rows = await CreditRiskDataRepository.getRiskCategorySummary();
    return rows.map(r => ({
      riskCategory: r.riskCategory,
      count: parseInt(r.count),
    }));
  },
};

module.exports = { uploadRouter, resolvers };

// resolvers.js re-export for server.js
