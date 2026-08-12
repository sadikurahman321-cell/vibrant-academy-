const express = require('express');
const cors = require('cors');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const API_HEADERS = {
  "accept": "*/*",
  "auth-key": "appxapi",
  "client-service": "Appx",
  "origin": "https://www.vibrantacademy.com",
  "referer": "https://www.vibrantacademy.com/",
  "source": "website",
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
};

const BASE_URL = "https://vibrant-video.mikey-nt.workers.dev";
const VIDEO_API = "https://smex.iownprince5.workers.dev";
const PDF_API = "https://vibrant-live-api.lovable.app/api/v1/vibrant/pdf";

const BATCHES = [
  { id: 8, cls: 11, title: "JEE 2028: 11th Class OG KOTA BATCH", imageUrl: "https://appx-content-v2.classx.co.in/paid_course3/2026-03-20-0_7755858005992874.jpeg", price: "Free", originalPrice: "", discount: "" },
  { id: 10, cls: 12, title: "JEE 2027: 12th Class OG KOTA Batch", imageUrl: "https://appx-content-v2.classx.co.in/paid_course3/2026-03-20-0_1711192735086824.jpeg", price: "Free", originalPrice: "", discount: "" },
  { id: 35, cls: 11, title: "JEE 2028: 11th Class P2 Batch", imageUrl: "https://appx-content-v2.classx.co.in/paid_course3/2026-06-28-0_5171654847118846.png", price: "Free", originalPrice: "", discount: "" },
  { id: 36, cls: 12, title: "JEE 2027: 12th Class A2 Batch", imageUrl: "https://appx-content-v2.classx.co.in/paid_course3/2026-06-10-0_5680222141996314.png", price: "Free", originalPrice: "", discount: "" },
  { id: 7, cls: 11, title: "Free Resources", imageUrl: "https://appx-content-v2.classx.co.in/paid_course3/2026-03-15-0_9931362198126962.jpeg", price: "Free", originalPrice: "", discount: "" }
];

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'Study Box' }));

// Get all batches
app.get('/api/batches', (req, res) => {
  res.json({ status: 200, data: BATCHES });
});

// Get folder contents
app.get('/api/content', async (req, res) => {
  try {
    const { course_id, parent_id = -1, start = 0 } = req.query;
    if (!course_id) return res.status(400).json({ error: 'course_id required' });
    const url = `${BASE_URL}/get/folder_contentsv3?course_id=${course_id}&parent_id=${parent_id}&start=${start}`;
    const response = await axios.get(url, { headers: API_HEADERS, timeout: 15000 });
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: error.message, status: error.response?.status });
  }
});

// Get live classes
app.get('/api/live', async (req, res) => {
  try {
    const { course_id, status = 'upcoming' } = req.query;
    if (!course_id) return res.status(400).json({ error: 'course_id required' });
    const url = `${BASE_URL}/get/live_classes?course_id=${course_id}&status=${status}`;
    const response = await axios.get(url, { headers: API_HEADERS, timeout: 15000 });
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Resolve video URL
app.get('/api/video', async (req, res) => {
  try {
    const { video_id, course_id } = req.query;
    if (!video_id || !course_id) return res.status(400).json({ error: 'video_id and course_id required' });
    const url = `${VIDEO_API}/?video_id=${video_id}&course_id=${course_id}`;
    const response = await axios.get(url, { headers: { ...API_HEADERS, "accept": "application/json" }, timeout: 15000 });
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Proxy PDF
app.get('/api/pdf', async (req, res) => {
  try {
    const { url } = req.query;
    if (!url) return res.status(400).json({ error: 'url required' });
    const response = await axios.get(`${PDF_API}?url=${encodeURIComponent(url)}`, {
      headers: API_HEADERS, responseType: 'arraybuffer', timeout: 30000
    });
    res.set('Content-Type', 'application/pdf');
    res.send(response.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PDF proxy stream
app.get('/api/pdf-proxy', async (req, res) => {
  try {
    const { url } = req.query;
    if (!url) return res.status(400).json({ error: 'url required' });
    const response = await axios.get(url, {
      headers: API_HEADERS, responseType: 'stream', maxRedirects: 5, timeout: 30000
    });
    res.set('Content-Type', response.headers['content-type'] || 'application/pdf');
    response.data.pipe(res);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 Study Box running at http://localhost:${PORT}`);
});
