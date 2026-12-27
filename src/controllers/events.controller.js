const eventsModel = require('../models/events.model');

function sendEventNotFound(req, res) {
  res.status(404).json({
    error: { status: 404, message: `Event with id '${req.params.id}' not found` },
  });
}

async function getAll(req, res) {
  const events = await eventsModel.findAll(req.query.city);
  res.json({ count: events.length, data: events });
}

async function getById(req, res) {
  const event = await eventsModel.findById(req.params.id);
  if (!event) {
    return sendEventNotFound(req, res);
  }
  res.json({ data: event });
}

async function create(req, res) {
  const event = await eventsModel.create(req.body);
  res.status(201).set('Location', `/api/events/${event.id}`).json({ data: event });
}

async function replace(req, res) {
  const event = await eventsModel.replace(req.params.id, req.body);
  if (!event) {
    return sendEventNotFound(req, res);
  }
  res.json({ data: event });
}

async function update(req, res) {
  const event = await eventsModel.update(req.params.id, req.body);
  if (!event) {
    return sendEventNotFound(req, res);
  }
  res.json({ data: event });
}

async function remove(req, res) {
  const removed = await eventsModel.remove(req.params.id);
  if (!removed) {
    return sendEventNotFound(req, res);
  }
  res.status(204).end();
}

module.exports = { getAll, getById, create, replace, update, remove };
