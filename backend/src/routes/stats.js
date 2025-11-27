const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../../data/items.json');

let statsCache = null;
let cacheTimestamp = null;
let fileWatcher = null;

function initializeWatcher() {
  if (fileWatcher) return;
  
  try {
    const fsWatch = require('fs');
    try {
      fsWatch.accessSync(DATA_PATH);
      fileWatcher = fsWatch.watch(DATA_PATH, (eventType, filename) => {
        if (eventType === 'change' && filename) {
          statsCache = null;
          cacheTimestamp = null;
        }
      });
      
      fileWatcher.on('error', (err) => {
        console.warn('Stats: File watcher error:', err.message);
        fileWatcher = null;
      });
    } catch (accessErr) {
      // File doesn't exist yet, will try again later
    }
  } catch (err) {
    console.warn('Stats: File watcher initialization failed:', err.message);
  }
}

function calculateStats(items) {
  if (items.length === 0) {
    return {
      total: 0,
      averagePrice: 0,
      minPrice: 0,
      maxPrice: 0
    };
  }

  const prices = items.map(item => item.price);
  return {
    total: items.length,
    averagePrice: prices.reduce((acc, cur) => acc + cur, 0) / prices.length,
    minPrice: Math.min(...prices),
    maxPrice: Math.max(...prices)
  };
}

router.get('/', async (req, res, next) => {
  try {
    initializeWatcher();
    
    const now = Date.now();
    const cacheValid = statsCache && cacheTimestamp && (now - cacheTimestamp < 5000);

    if (cacheValid) {
      return res.json(statsCache);
    }

    const raw = await fs.readFile(DATA_PATH, 'utf8');
    const items = JSON.parse(raw);
    const stats = calculateStats(items);

    statsCache = stats;
    cacheTimestamp = now;

    res.json(stats);
  } catch (err) {
    next(err);
  }
});

module.exports = router;