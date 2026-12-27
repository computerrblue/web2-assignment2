const fs = require('fs/promises');
const path = require('path');
const { randomUUID } = require('crypto');

const DATA_DIR = path.join(__dirname, '..', '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'events.json');

const FIELDS = {
  title: { type: 'string', required: true },
  city: { type: 'string', required: true },
  date: { type: 'date', required: true },
  capacity: { type: 'integer', required: false, min: 1 },
};

const FIELD_NAMES = Object.keys(FIELDS);

function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00Z`);
  // Rejects dates like 2027-02-30, which Date silently rolls over to March.
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

function checkField(name, value, rule) {
  switch (rule.type) {
    case 'string':
      if (typeof value !== 'string' || value.trim() === '') {
        return `${name} must be a non-empty string`;
      }
      return null;
    case 'date':
      if (!isValidDate(value)) {
        return `${name} must be a valid date in format YYYY-MM-DD`;
      }
      return null;
    case 'integer':
      if (!Number.isInteger(value)) {
        return `${name} must be an integer`;
      }
      if (rule.min !== undefined && value < rule.min) {
        return `${name} must be greater than ${rule.min - 1}`;
      }
      return null;
    default:
      return null;
  }
}

// partial = false for POST/PUT (every required field must be present),
// partial = true for PATCH (only the fields that were sent are checked).
function validate(body, { partial }) {
  const errors = [];

  for (const name of FIELD_NAMES) {
    const rule = FIELDS[name];
    const isMissing = body[name] === undefined;

    if (isMissing) {
      if (rule.required && !partial) {
        errors.push(`${name} is required`);
      }
      continue;
    }

    const error = checkField(name, body[name], rule);
    if (error) {
      errors.push(error);
    }
  }

  if (partial && Object.keys(pickFields(body)).length === 0) {
    errors.push(`body must contain at least one of: ${FIELD_NAMES.join(', ')}`);
  }

  return errors;
}

// Keeps only the fields of this variant. Server fields (id, createdAt, updatedAt)
// and any unknown fields sent by the client are dropped here.
function pickFields(body) {
  const result = {};
  for (const name of FIELD_NAMES) {
    if (body[name] !== undefined) {
      result[name] = body[name];
    }
  }
  return result;
}

async function writeAll(events) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(events, null, 2) + '\n', 'utf8');
}

async function readAll() {
  try {
    const content = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(content);
  } catch (err) {
    if (err.code !== 'ENOENT') {
      throw err;
    }
    // The data file does not exist yet, so create an empty one.
    await writeAll([]);
    return [];
  }
}

async function findAll(city) {
  const events = await readAll();
  if (city === undefined) {
    return events;
  }
  const wanted = String(city).toLowerCase();
  return events.filter((event) => event.city.toLowerCase() === wanted);
}

async function findById(id) {
  const events = await readAll();
  return events.find((event) => event.id === id);
}

async function create(body) {
  const events = await readAll();
  const now = new Date().toISOString();
  const event = { id: randomUUID(), ...pickFields(body), createdAt: now, updatedAt: now };
  events.push(event);
  await writeAll(events);
  return event;
}

// PUT: old fields that were not sent are removed.
async function replace(id, body) {
  const events = await readAll();
  const index = events.findIndex((event) => event.id === id);
  if (index === -1) {
    return null;
  }
  events[index] = {
    id,
    ...pickFields(body),
    createdAt: events[index].createdAt,
    updatedAt: new Date().toISOString(),
  };
  await writeAll(events);
  return events[index];
}

// PATCH: old fields that were not sent are kept.
async function update(id, body) {
  const events = await readAll();
  const index = events.findIndex((event) => event.id === id);
  if (index === -1) {
    return null;
  }
  events[index] = {
    ...events[index],
    ...pickFields(body),
    updatedAt: new Date().toISOString(),
  };
  await writeAll(events);
  return events[index];
}

async function remove(id) {
  const events = await readAll();
  const index = events.findIndex((event) => event.id === id);
  if (index === -1) {
    return false;
  }
  events.splice(index, 1);
  await writeAll(events);
  return true;
}

module.exports = { validate, findAll, findById, create, replace, update, remove };
