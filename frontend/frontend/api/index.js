const path = require('path');
const createApp = require('./createApp');

module.exports = createApp({ dataDir: path.join(__dirname, 'data') });
