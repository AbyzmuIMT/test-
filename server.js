const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const { spawn } = require('child_process');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;
const CLI_TIMEOUT_MS = 60000;

// Cấu hình CORS để cho phép từ localhost và các origin khác
app.use(cors({
  origin: [
    'http://localhost:4000',
    'http://127.0.0.1:4000',
    'http://localhost:3000',
    process.env.CORS_ORIGIN || ''
  ].filter(Boolean),
  credentials: true
}));

app.use(express.json());

// Serve static files and index.html
app.use(express.static(__dirname));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));

function runMyriad(args, chainId) {
  const cid = chainId || process.env.MYRIAD_CHAIN_ID;
  return new Promise((resolve, reject) => {
    const env = { ...process.env };
    const fullArgs = [];
    if (cid) fullArgs.push('--chain-id', String(cid));
    fullArgs.push(...args);
    const child = spawn('myriad', fullArgs, { env });

    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => {
      child.kill('SIGTERM');
      reject(new Error('myriad timeout (60s)'));
    }, CLI_TIMEOUT_MS);

    child.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    child.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    child.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });

    child.on('close', (code) => {
      clearTimeout(timer);
      if (code !== 0) {
        return reject(
          new Error(
            `myriad exited with code ${code}: ${stderr || stdout || 'no output'}`
          )
        );
      }

      try {
        const json = JSON.parse(stdout);
        resolve(json);
      } catch (e) {
        resolve({ raw: stdout.trim(), stderr: stderr.trim() });
      }
    });
  });
}

app.get('/api/health', (req, res) => {
  res.json({ ok: true, message: 'Myriad tracker backend is running' });
});

app.get('/api/markets', async (req, res) => {
  try {
    const state = req.query.state || 'open';
    const limit = Math.min(Number(req.query.limit) || 30, 100);
    const keyword = (req.query.keyword || '').trim();
    const args = [
      'markets', 'list',
      '--state', state,
      '--order', 'volume',
      '--sort', 'desc',
      '--limit', String(limit),
      '--json'
    ];
    if (keyword) args.push('--keyword', keyword);
    const result = await runMyriad(args);
    res.json({ ok: true, data: result });
  } catch (err) {
    res.status(500).json({
      ok: false,
      error: err.message || String(err),
    });
  }
});

app.get('/api/wallet/balances', async (req, res) => {
  try {
    const args = ['wallet', 'balances', '--json'];
    const result = await runMyriad(args);
    res.json({ ok: true, data: result });
  } catch (err) {
    res.status(500).json({
      ok: false,
      error: err.message || String(err),
    });
  }
});

app.get('/api/portfolio', async (req, res) => {
  try {
    const limit = Number(req.query.limit) || 20;
    const args = ['portfolio', '--limit', String(limit), '--json'];
    const result = await runMyriad(args);
    res.json({ ok: true, data: result });
  } catch (err) {
    res.status(500).json({
      ok: false,
      error: err.message || String(err),
    });
  }
});

app.post('/api/trade/buy', async (req, res) => {
  try {
    const { marketId, outcomeId, value, dryRun } = req.body || {};

    if (!marketId || outcomeId === undefined || outcomeId === null || !value) {
      return res.status(400).json({
        ok: false,
        error: 'Thiếu marketId, outcomeId hoặc value',
      });
    }

    const args = [
      'trade',
      'buy',
      '--market-id',
      String(marketId),
      '--outcome-id',
      String(outcomeId),
      '--value',
      String(value),
      '--json',
    ];

    if (dryRun) {
      args.push('--dry-run');
    }

    const result = await runMyriad(args);
    res.json({ ok: true, data: result });
  } catch (err) {
    res.status(500).json({
      ok: false,
      error: err.message || String(err),
    });
  }
});

app.post('/api/trade/sell', async (req, res) => {
  try {
    const { marketId, outcomeId, value, dryRun } = req.body || {};

    if (!marketId || outcomeId === undefined || outcomeId === null || !value) {
      return res.status(400).json({
        ok: false,
        error: 'Thiếu marketId, outcomeId hoặc value',
      });
    }

    const args = [
      'trade',
      'sell',
      '--market-id',
      String(marketId),
      '--outcome-id',
      String(outcomeId),
      '--value',
      String(value),
      '--json',
    ];

    if (dryRun) {
      args.push('--dry-run');
    }

    const result = await runMyriad(args);
    res.json({ ok: true, data: result });
  } catch (err) {
    res.status(500).json({
      ok: false,
      error: err.message || String(err),
    });
  }
});

app.post('/api/claim/all', async (req, res) => {
  try {
    const { dryRun } = req.body || {};
    const args = ['claim', 'all', '--json'];
    if (dryRun) {
      args.push('--dry-run');
    }
    const result = await runMyriad(args);
    res.json({ ok: true, data: result });
  } catch (err) {
    res.status(500).json({
      ok: false,
      error: err.message || String(err),
    });
  }
});

app.listen(PORT, () => {
  console.log(`Myriad tracker: mở trình duyệt tại http://localhost:${PORT}`);
});

