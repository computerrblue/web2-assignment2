const express = require('express');
const eventsController = require('../controllers/events.controller');
const eventsModel = require('../models/events.model');
const validate = require('../middleware/validate');
const methodNotAllowed = require('../middleware/methodNotAllowed');

const router = express.Router();

router.route('/')
  .get(eventsController.getAll)
  .post(validate(eventsModel.validate), eventsController.create)
  .all(methodNotAllowed('GET, POST'));

router.route('/:id')
  .get(eventsController.getById)
  .put(validate(eventsModel.validate), eventsController.replace)
  .patch(validate(eventsModel.validate, { partial: true }), eventsController.update)
  .delete(eventsController.remove)
  .all(methodNotAllowed('GET, PUT, PATCH, DELETE'));

module.exports = router;
