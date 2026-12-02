const express = require('express');
const path = require('path');
const { openTaskStore } = require('./database');

function createApp({ dbPath = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'tareas.sqlite') } = {}) {
  const app = express();
  const tareas = openTaskStore(dbPath);
  app.locals.closeDatabase = tareas.close;
  app.use(express.json());
  app.use(express.static(path.join(__dirname, '..', 'public')));

  const metricas = { solicitudes: 0, errores: 0, inicio: Date.now() };

  // Registro (log) simple de cada solicitud: base para el monitoreo.
  app.use((req, res, next) => {
    metricas.solicitudes++;
    const t0 = Date.now();
    res.on('finish', () => {
      if (res.statusCode >= 500) metricas.errores++;
      if (process.env.NODE_ENV !== 'test') console.log(JSON.stringify({ nivel: 'info', metodo: req.method, ruta: req.path, estado: res.statusCode, ms: Date.now() - t0 }));
    });
    next();
  });

  app.get('/health', (req, res) => res.json({ estado: 'ok' }));

  app.get('/metrics', (req, res) => res.json({
    solicitudes: metricas.solicitudes,
    errores: metricas.errores,
    tareas: tareas.count(),
    segundosActivo: Math.round((Date.now() - metricas.inicio) / 1000)
  }));

  app.get('/api/tareas', (req, res) => res.json(tareas.list()));

  app.post('/api/tareas', (req, res) => {
    const titulo = typeof req.body?.titulo === 'string' ? req.body.titulo.trim() : '';
    if (!titulo) return res.status(400).json({ error: 'El título es obligatorio' });
    res.status(201).json(tareas.insert(titulo));
  });

  app.patch('/api/tareas/:id', (req, res) => {
    const tarea = tareas.toggle(Number(req.params.id));
    if (!tarea) return res.status(404).json({ error: 'Tarea no encontrada' });
    res.json(tarea);
  });

  app.delete('/api/tareas/:id', (req, res) => {
    const tarea = tareas.remove(parseInt(req.params.id));
    if (!tarea) return res.status(404).json({ error: 'Tarea no encontrada' });
    res.json({ mensaje: 'Tarea eliminada', tarea });
  });

  return app;
}

module.exports = { createApp };
