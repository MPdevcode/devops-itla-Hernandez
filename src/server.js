const { createApp } = require('./app');
const PORT = process.env.PORT || 3000;
const app = createApp();
const server = app.listen(PORT, () => console.log(`Servidor escuchando en http://localhost:${PORT}`));
server.on('close', app.locals.closeDatabase);

module.exports = server;
