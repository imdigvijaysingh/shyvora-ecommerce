const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
    {
        orderNumber: {
            type: String,
            required: true,
            unique: true,
        },
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },
        customerName: {
            type: String,
            required: true,
            trim: true,
        },
        whatsappNumber: {
            type: String,
            required: true,
            trim: true,
        },
        orderItems: [
            {
                productId: { type: String },
                name: { type: String, required: true },
                qty: { type: Number, required: true },
                image: { type: String, required: true },
                price: { type: Number, required: true },
                category: { type: String },
                size: { type: String },
                color: { type: String },
                product: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: 'Product',
                },
            },
        ],
        shippingAddress: {
            address: { type: String, required: true },
            city: { type: String, required: true },
            postalCode: { type: String, required: true },
            country: { type: String, default: 'India' },
        },
        paymentMethod: {
            type: String,
            required: true,
            default: 'UPI',
        },
        paymentResult: {
            id: { type: String },
            status: { type: String },
            update_time: { type: String },
        },
        itemsPrice: {
            type: Number,
            required: true,
            default: 0.0,
        },
        taxPrice: {
            type: Number,
            required: true,
            default: 0.0,
        },
        shippingPrice: {
            type: Number,
            required: true,
            default: 0.0,
        },
        totalPrice: {
            type: Number,
            required: true,
            default: 0.0,
        },
        status: {
            type: String,
            enum: ['Placed', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'],
            default: 'Placed',
        },
        trackingNote: {
            type: String,
            default: 'Order received via Pay & Go checkout.',
        },
        statusHistory: [
            {
                status: { type: String, required: true },
                note: { type: String, default: '' },
                updatedAt: { type: Date, default: Date.now },
            },
        ],
        isPaid: {
            type: Boolean,
            required: true,
            default: true,
        },
        paidAt: {
            type: Date,
        },
        isDelivered: {
            type: Boolean,
            required: true,
            default: false,
        },
        deliveredAt: {
            type: Date,
        },
    },
    {
        timestamps: true,
    }
);

const Order = mongoose.model('Order', orderSchema);

module.exports = Order;
