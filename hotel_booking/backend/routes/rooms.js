const express = require('express');
const { searchRooms } = require('../controllers/roomController');
const router = express.Router();

router.get('/search', searchRooms);

module.exports = router;