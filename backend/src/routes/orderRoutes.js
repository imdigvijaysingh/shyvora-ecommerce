const express = require('express');
const router = express.Router();
const {
    createGuestOrder,
    trackOrder,
    lookupOrders,
    getAllOrdersAdmin,
    updateOrderStatus,
} = require('../controllers/orderController');
const { protect, admin } = require('../middleware/authMiddleware');

router.post('/', createGuestOrder);
router.get('/lookup', lookupOrders);
router.get('/track/:orderNumber', trackOrder);
router.get('/', protect, admin, getAllOrdersAdmin);
router.put('/:id/status', protect, admin, updateOrderStatus);

module.exports = router;
