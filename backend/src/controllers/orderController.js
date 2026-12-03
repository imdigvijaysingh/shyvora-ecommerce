const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');

function isDbConnected() {
    return mongoose.connection.readyState === 1;
}

function generateOrderNumber() {
    return `SHY-${Math.floor(100000 + Math.random() * 900000)}`;
}

const createGuestOrder = async (req, res) => {
    if (!isDbConnected()) {
        return res.status(503).json({ message: 'Database unavailable' });
    }

    const {
        customerName,
        whatsappNumber,
        shippingAddress,
        paymentMethod,
        orderItems,
    } = req.body;

    if (!customerName || !whatsappNumber || !Array.isArray(orderItems) || orderItems.length === 0) {
        return res.status(400).json({
            message: 'Customer name, WhatsApp number, and at least one item are required',
        });
    }

    const normalizedItems = orderItems.map((item) => ({
        productId: String(item.productId || item.id || ''),
        name: item.name,
        qty: Number(item.qty || item.quantity || 1),
        image: item.image || item.img || '',
        price: Number(item.price || 0),
        category: item.category || '',
        product: mongoose.Types.ObjectId.isValid(item.product || item.id)
            ? item.product || item.id
            : undefined,
    }));

    const itemsPrice =
        Math.round(
            normalizedItems.reduce((sum, item) => sum + item.price * item.qty, 0) * 100
        ) / 100;
    const taxPrice = Math.round(itemsPrice * 0.18 * 100) / 100;
    const shippingPrice = 0;
    const totalPrice = Math.round((itemsPrice + taxPrice + shippingPrice) * 100) / 100;

    let orderNumber = generateOrderNumber();
    while (await Order.exists({ orderNumber })) {
        orderNumber = generateOrderNumber();
    }

    const order = await Order.create({
        orderNumber,
        customerName: String(customerName).trim(),
        whatsappNumber: String(whatsappNumber).trim(),
        orderItems: normalizedItems,
        shippingAddress: {
            address: shippingAddress?.address || 'Express Delivery Address',
            city: shippingAddress?.city || 'India',
            postalCode: shippingAddress?.postalCode || '000000',
            country: shippingAddress?.country || 'India',
        },
        paymentMethod: paymentMethod || 'UPI',
        itemsPrice,
        taxPrice,
        shippingPrice,
        totalPrice,
        status: 'Placed',
        trackingNote: 'Order received via Pay & Go checkout.',
        statusHistory: [
            {
                status: 'Placed',
                note: 'Order received via Pay & Go checkout.',
                updatedAt: new Date(),
            },
        ],
        isPaid: paymentMethod !== 'COD',
        paidAt: paymentMethod !== 'COD' ? new Date() : undefined,
    });

    // Decrement stock for matching MongoDB products when possible
    for (const item of normalizedItems) {
        if (item.product) {
            await Product.findByIdAndUpdate(item.product, {
                $inc: { countInStock: -Math.abs(item.qty) },
            });
        }
    }

    return res.status(201).json(order);
};

const trackOrder = async (req, res) => {
    if (!isDbConnected()) {
        return res.status(503).json({ message: 'Database unavailable' });
    }

    const rawId = String(req.params.orderNumber || '').trim().replace(/^#/, '');
    const order = await Order.findOne({
        orderNumber: new RegExp(`^${rawId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
    });

    if (!order) {
        return res.status(404).json({ message: 'Order not found' });
    }

    return res.json(order);
};

const lookupOrders = async (req, res) => {
    if (!isDbConnected()) {
        return res.status(503).json({ message: 'Database unavailable' });
    }

    const { orderNumber, whatsapp } = req.query;
    if (!orderNumber && !whatsapp) {
        return res.status(400).json({ message: 'Provide orderNumber or whatsapp to search' });
    }

    const filter = {};
    if (orderNumber) {
        const clean = String(orderNumber).trim().replace(/^#/, '');
        filter.orderNumber = new RegExp(`^${clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
    }
    if (whatsapp) {
        const digits = String(whatsapp).replace(/\D/g, '');
        if (digits) {
            filter.whatsappNumber = new RegExp(digits.slice(-10));
        }
    }

    const orders = await Order.find(filter).sort({ createdAt: -1 }).limit(10);
    return res.json(orders);
};

const getAllOrdersAdmin = async (req, res) => {
    if (!isDbConnected()) {
        return res.status(503).json({ message: 'Database unavailable' });
    }

    const orders = await Order.find({}).sort({ createdAt: -1 });
    return res.json(orders);
};

const updateOrderStatus = async (req, res) => {
    if (!isDbConnected()) {
        return res.status(503).json({ message: 'Database unavailable' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
        return res.status(404).json({ message: 'Order not found' });
    }

    const { status, trackingNote } = req.body;
    const validStatuses = ['Placed', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];
    if (status && !validStatuses.includes(status)) {
        return res.status(400).json({ message: 'Invalid order status' });
    }

    if (status) {
        order.status = status;
        if (status === 'Delivered') {
            order.isDelivered = true;
            order.deliveredAt = new Date();
            order.isPaid = true;
            if (!order.paidAt) order.paidAt = new Date();
        }
    }

    if (trackingNote !== undefined) {
        order.trackingNote = trackingNote;
    }

    order.statusHistory.push({
        status: order.status,
        note: trackingNote || `Status updated to ${order.status}`,
        updatedAt: new Date(),
    });

    const updated = await order.save();
    return res.json(updated);
};

module.exports = {
    createGuestOrder,
    trackOrder,
    lookupOrders,
    getAllOrdersAdmin,
    updateOrderStatus,
};
