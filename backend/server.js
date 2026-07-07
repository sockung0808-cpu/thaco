const createApp = require('./createApp');
const path = require('path');

const app = createApp({ dataDir: path.join(__dirname, 'data') });
const PORT = process.env.PORT || 5055;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Backend máy in: http://localhost:${PORT}`);
});
