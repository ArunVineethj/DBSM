const express = require('express');
const path = require('path');
const app = express();

// Serve the single-page app (index.html) as static
app.use(express.static(path.join(__dirname, '..')));

// Catch-all: return index.html for any route (SPA support)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`DBSM Hostel Management System running on port ${PORT}`);
});
