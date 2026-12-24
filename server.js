const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

let latestImage = null;

// استقبال الصورة من ESP32-CAM
app.post('/upload', express.raw({ type: 'image/jpeg', limit: '5mb' }), (req, res) => {
  if (req.body && req.body.length > 0) {
    latestImage = req.body;
    res.status(200).send('OK');
  } else {
    res.status(400).send('No image');
  }
});

// عرض آخر صورة للمتصفح
app.get('/image', (req, res) => {
  if (latestImage) {
    res.set('Content-Type', 'image/jpeg');
    res.set('Cache-Control', 'no-store');
    res.send(latestImage);
  } else {
    res.status(404).send('Waiting for camera...');
  }
});

// صفحة الويب اللي هتفتحها من شبين القناطر
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="ar" dir="rtl">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Adawy Cam Live</title>
      <style>
        body { background: #111; color: #fff; text-align: center; font-family: sans-serif; margin: 0; padding: 20px; }
        img { max-width: 100%; max-height: 80vh; border: 2px solid #333; border-radius: 8px; }
        p { color: #aaa; font-size: 14px; }
      </style>
    </head>
    <body>
      <h2>بث الكاميرا المباشر</h2>
      <img id="cam" src="/image" alt="جاري انتظار الصورة من الكاميرا..." />
      <p id="status">جاري التحديث تلقائياً...</p>
      <script>
        const img = document.getElementById('cam');
        const status = document.getElementById('status');
        function refresh() {
          const next = new Image();
          next.onload = () => {
            img.src = next.src;
            status.textContent = 'آخر تحديث: ' + new Date().toLocaleTimeString('ar-EG');
            setTimeout(refresh, 500);
          };
          next.onerror = () => {
            setTimeout(refresh, 1000);
          };
          next.src = '/image?t=' + Date.now();
        }
        setTimeout(refresh, 500);
      </script>
    </body>
    </html>
  `);
});

app.listen(PORT, () => console.log('Server running on port ' + PORT));
