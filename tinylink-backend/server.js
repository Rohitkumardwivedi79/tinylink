require('dotenv').config();
const express = require('express');
const cors = require('cors');
const pool = require('./db');
const { isValidUrl, isValidCode, generateCode } = require('./utils/validation');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Test database connection
pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('Database connection failed:', err);
  } else {
    console.log('Database connected successfully');
  }
});

// Health check
app.get('/healthz', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true, version: '1.0', db: 'connected' });
  } catch (error) {
    res.status(500).json({ ok: false, version: '1.0', db: 'disconnected', error: error.message });
  }
});

// Create short link
app.post('/api/links', async (req, res) => {
  try {
    const { url, code } = req.body;

    if (!url || !isValidUrl(url)) {
      return res.status(400).json({ error: 'Invalid URL' });
    }

    let shortCode = code;
    if (shortCode) {
      if (!isValidCode(shortCode)) {
        return res.status(400).json({ error: 'Invalid code format' });
      }
    } else {
      shortCode = generateCode();
    }

    const result = await pool.query(
      'INSERT INTO links (code, url) VALUES ($1, $2) RETURNING *',
      [shortCode, url]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create link error:', error);
    if (error.code === '23505') {
      return res.status(409).json({ error: 'Code already exists' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
});

// List all links
app.get('/api/links', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM links ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    console.error('List links error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get link stats
app.get('/api/links/:code', async (req, res) => {
  try {
    const { code } = req.params;
    const result = await pool.query('SELECT * FROM links WHERE code = $1', [code]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Link not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Track click (for frontend stats page)
app.post('/api/links/:code/click', async (req, res) => {
  try {
    const { code } = req.params;
    
    const result = await pool.query('SELECT * FROM links WHERE code = $1', [code]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Link not found' });
    }

    const link = result.rows[0];
    
    // Update clicks and last_clicked
    const updateResult = await pool.query(
      'UPDATE links SET clicks = clicks + 1, last_clicked = NOW() WHERE code = $1 RETURNING clicks, last_clicked',
      [code]
    );
    
    console.log(`Click tracked for ${code}: ${updateResult.rows[0].clicks} clicks`);
    
    res.json({ 
      url: link.url,
      clicks: updateResult.rows[0].clicks,
      last_clicked: updateResult.rows[0].last_clicked
    });
  } catch (error) {
    console.error('Click tracking error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete link
app.delete('/api/links/:code', async (req, res) => {
  try {
    const { code } = req.params;
    const result = await pool.query('DELETE FROM links WHERE code = $1 RETURNING *', [code]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Link not found' });
    }

    res.json({ message: 'Link deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Redirect handler (must be last to avoid conflicts)
app.get('/:code', async (req, res) => {
  try {
    const { code } = req.params;
    console.log(`Redirect request for code: ${code}`);
    
    // Skip if it's an API route or healthz
    if (code.startsWith('api') || code === 'healthz') {
      return res.status(404).json({ error: 'Not found' });
    }
    
    const result = await pool.query('SELECT * FROM links WHERE code = $1', [code]);
    console.log(`Query result:`, result.rows);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Link not found' });
    }

    const link = result.rows[0];
    console.log(`Found link:`, link);
    
    // Update clicks and last_clicked
    const updateResult = await pool.query(
      'UPDATE links SET clicks = clicks + 1, last_clicked = NOW() WHERE code = $1 RETURNING clicks, last_clicked',
      [code]
    );
    console.log(`Update result:`, updateResult.rows[0]);
    
    console.log(`Redirecting ${code} to ${link.url}`);
    res.redirect(302, link.url);
  } catch (error) {
    console.error('Redirect error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});