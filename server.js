const express = require('express');
const axios = require('axios');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// API Endpoint to fetch video data
app.post('/api/download', async (req, res) => {
    const { url } = req.body;

    if (!url || !url.includes('tiktok.com')) {
        return res.status(400).json({ error: 'Please provide a valid TikTok URL.' });
    }

    try {
        // Using tikwm.com free public API for TikTok scraping
        const response = await axios.post('https://www.tikwm.com/api/', { url: url });
        const data = response.data;

        if (data.code !== 0) {
            return res.status(400).json({ error: 'Video not found or is private.' });
        }

        // Send back parsed data
        res.json({
            success: true,
            author: data.data.author.unique_id,
            authorAvatar: data.data.author.avatar,
            title: data.data.title,
            cover: data.data.cover,
            noWatermark: data.data.play,
            watermark: data.data.wmplay,
            audio: data.data.music
        });

    } catch (error) {
        console.error('Error fetching TikTok data:', error.message);
        res.status(500).json({ error: 'Failed to fetch video data. Please try again later.' });
    }
});

// Proxy endpoint to force file download (bypasses CORS issues and forces "Save As")
app.get('/api/proxy-download', async (req, res) => {
    const { url, type } = req.query;
    
    if (!url) return res.status(400).send('URL is required');

    try {
        const response = await axios({
            method: 'GET',
            url: url,
            responseType: 'stream'
        });

        // Set headers to force download
        const extension = type === 'audio' ? 'mp3' : 'mp4';
        const filename = `TikSave_${Date.now()}.${extension}`;
        
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.setHeader('Content-Type', response.headers['content-type']);
        
        // Pipe the file stream to the client
        response.data.pipe(res);
    } catch (error) {
        console.error('Proxy download error:', error.message);
        res.status(500).send('Error downloading file');
    }
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});