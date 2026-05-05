const express = require('express');
const router = express.Router();
const axios = require('axios');
// List public Google Drive video links (replace with your own logic or static list)
const { google } = require('googleapis');
const API_KEY = 'AIzaSyASLrW9SVwCaiKgJzEZ9LDKJ3Kd-XcXJCE';

router.get('/list', async (req, res) => {
  const folderId = req.query.folderId || '1WTyEvvAO3Yj1B2JMACgl9HOcjJOtaFz_';
  const drive = google.drive({ version: 'v3', auth: API_KEY });
  try {
    // Cache video list for 10 minutes to reduce Drive API calls
    res.setHeader('Cache-Control', 'public, max-age=600');
    
    const response = await drive.files.list({
      q: `'${folderId}' in parents and mimeType contains 'video/' and trashed=false`,
      fields: 'files(id, name, mimeType, thumbnailLink)',
      key: API_KEY,
      pageSize: 50 // Limit results to reduce response size
    });
    const videos = response.data.files.map(file => ({
      id: file.id,
      name: file.name,
      mimeType: file.mimeType,
      thumbnailLink: file.thumbnailLink,
      // Direct link to Google Drive viewer - bypasses our server completely
      playableLink: `https://drive.google.com/file/d/${file.id}/preview`
    }));
    res.json(videos);
  } catch (error) {
    console.error(error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to list videos.' });
  }
});


router.get('/stream/:id', async (req, res) => {
  const fileId = req.params.id;
  
  try {
    // CRITICAL: For Vercel/serverless ALWAYS redirect to avoid bandwidth limits
    // Never proxy video content through serverless functions
    const isServerless = process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.VERCEL_ENV;
    
    if (isServerless || process.env.NODE_ENV === 'production') {
      // Cache redirect for 1 hour to reduce repeated requests
      res.setHeader('Cache-Control', 'public, max-age=3600');
      // Redirect to Google Drive viewer for PDFs and videos
      const directUrl = `https://drive.google.com/file/d/${fileId}/preview#toolbar=0`;
      return res.redirect(307, directUrl); // 307 preserves method
    }

    // Local development: proxy the file for better CORS handling
    const downloadUrl = `https://drive.google.com/uc?export=download&id=${fileId}`;
    const drive = google.drive({ version: 'v3', auth: API_KEY });

    // Fetch metadata so we can set a correct Content-Type and filename
    let meta = null;
    try {
      meta = await drive.files.get({ fileId, fields: 'name, mimeType' });
    } catch (metaErr) {
      console.warn('Could not fetch file metadata:', metaErr.message || metaErr);
    }

    const filename = meta?.data?.name || `${fileId}`;
    const mimeType = meta?.data?.mimeType;

    // If the client explicitly asked for download, set attachment
    if (req.query.download) {
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition');
    }

    // Support Range requests so the browser can seek.
    // Forward client's Range header to Google and relay back Content-Range/206 when available.
    const range = req.headers.range;
    const axiosOptions = {
      responseType: 'stream',
      // include Range header only if provided by the client
      headers: range ? { Range: range } : {},
      // allow non-2xx so we can forward 206 responses
      validateStatus: status => status < 500
    };

    const response = await axios.get(downloadUrl, axiosOptions);

    // Prefer the drive metadata mimeType when available. For PDFs, force inline
    const contentType = mimeType || response.headers['content-type'] || 'application/octet-stream';
    res.setHeader('Content-Type', contentType);
    if (contentType === 'application/pdf') {
      // Ensure the browser will try to display inline instead of downloading
      res.setHeader('Content-Disposition', `inline; filename="${filename}"`);
      res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition');
    }

    // Forward range-related headers from Google when present
    if (response.status === 206 || response.headers['content-range']) {
      if (response.headers['content-range']) res.setHeader('Content-Range', response.headers['content-range']);
      if (response.headers['accept-ranges']) res.setHeader('Accept-Ranges', response.headers['accept-ranges']);
      if (response.headers['content-length']) res.setHeader('Content-Length', response.headers['content-length']);
      // respond with Partial Content status so browser knows seeking worked
      res.status(206);
    } else {
      // Normal full response
      if (response.headers['content-length']) res.setHeader('Content-Length', response.headers['content-length']);
    }

    // Allow cross-origin embedding/fetching from frontend (adjust origin in production)
    res.setHeader('Access-Control-Allow-Origin', '*');

    response.data.pipe(res);
  } catch (error) {
    console.error(error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to stream video.' });
  }
});

module.exports = router;
