const express = require('express');
const Trip = require('../models/Trip');

const router = express.Router();

router.get('/:id', async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id);

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found',
        data: null,
      });
    }

    return res.json({
      success: true,
      message: 'Trip fetched successfully',
      data: trip,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
