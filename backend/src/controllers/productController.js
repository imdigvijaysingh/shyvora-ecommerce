const mongoose = require('mongoose');
const Product = require('../models/Product');
const { defaultProducts } = require('../data/defaultCatalog');

function isDbConnected() {
    return mongoose.connection.readyState === 1;
}

function serializeProduct(doc) {
    return {
        id: String(doc._id),
        _id: doc._id,
        name: doc.name,
        category: doc.category,
        brand: doc.brand || 'Shyvora',
        rating: doc.rating ?? 4.5,
        reviews: doc.numReviews ?? 0,
        numReviews: doc.numReviews ?? 0,
        price: doc.price,
        oldPrice: doc.oldPrice ?? null,
        discount: doc.discount ?? null,
        countInStock: doc.countInStock ?? 0,
        img: doc.image,
        image: doc.image,
        description: doc.description || '',
        featured: Boolean(doc.featured),
        isActive: doc.isActive !== false,
        createdAt: doc.createdAt,
        updatedAt: doc.updatedAt,
    };
}

async function ensureSeededProducts() {
    const count = await Product.countDocuments();
    if (count === 0) {
        await Product.insertMany(defaultProducts);
    }
}

const getProducts = async (req, res) => {
    if (!isDbConnected()) {
        return res.status(503).json({ message: 'Database unavailable' });
    }

    await ensureSeededProducts();

    const { category, q } = req.query;
    const filter = { isActive: { $ne: false } };

    if (category) {
        filter.category = new RegExp(`^${String(category).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
    }

    if (q) {
        const regex = new RegExp(String(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        filter.$or = [{ name: regex }, { category: regex }, { brand: regex }];
    }

    const docs = await Product.find(filter).sort({ createdAt: -1 });
    return res.json(docs.map(serializeProduct));
};

const getAllProductsAdmin = async (req, res) => {
    if (!isDbConnected()) {
        return res.status(503).json({ message: 'Database unavailable' });
    }

    await ensureSeededProducts();
    const docs = await Product.find({}).sort({ createdAt: -1 });
    return res.json(docs.map(serializeProduct));
};

const createProduct = async (req, res) => {
    if (!isDbConnected()) {
        return res.status(503).json({ message: 'Database unavailable' });
    }

    const {
        name,
        category,
        brand,
        price,
        oldPrice,
        discount,
        countInStock,
        image,
        img,
        description,
        rating,
        numReviews,
        featured,
        isActive,
    } = req.body;

    if (!name || !category || price === undefined) {
        return res.status(400).json({ message: 'Name, category, and price are required' });
    }

    const product = await Product.create({
        user: req.user?._id,
        name: String(name).trim(),
        category: String(category).trim(),
        brand: brand ? String(brand).trim() : 'Shyvora',
        price: Number(price),
        oldPrice: oldPrice !== null && oldPrice !== '' && oldPrice !== undefined ? Number(oldPrice) : null,
        discount: discount ? String(discount).trim() : null,
        countInStock: Number(countInStock ?? 25),
        image:
            image ||
            img ||
            'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80',
        description: description || '',
        rating: Number(rating ?? 4.6),
        numReviews: Number(numReviews ?? 12),
        featured: Boolean(featured),
        isActive: isActive !== false,
    });

    return res.status(201).json(serializeProduct(product));
};

const updateProduct = async (req, res) => {
    if (!isDbConnected()) {
        return res.status(503).json({ message: 'Database unavailable' });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
        return res.status(404).json({ message: 'Product not found' });
    }

    const body = req.body;
    if (body.name !== undefined) product.name = String(body.name).trim();
    if (body.category !== undefined) product.category = String(body.category).trim();
    if (body.brand !== undefined) product.brand = String(body.brand).trim();
    if (body.price !== undefined) product.price = Number(body.price);
    if (body.oldPrice !== undefined) {
        product.oldPrice =
            body.oldPrice !== null && body.oldPrice !== '' ? Number(body.oldPrice) : null;
    }
    if (body.discount !== undefined) {
        product.discount = body.discount ? String(body.discount).trim() : null;
    }
    if (body.countInStock !== undefined) product.countInStock = Number(body.countInStock);
    if (body.image !== undefined || body.img !== undefined) {
        product.image = body.image || body.img;
    }
    if (body.description !== undefined) product.description = body.description;
    if (body.rating !== undefined) product.rating = Number(body.rating);
    if (body.numReviews !== undefined) product.numReviews = Number(body.numReviews);
    if (body.featured !== undefined) product.featured = Boolean(body.featured);
    if (body.isActive !== undefined) product.isActive = Boolean(body.isActive);

    const updated = await product.save();
    return res.json(serializeProduct(updated));
};

const deleteProduct = async (req, res) => {
    if (!isDbConnected()) {
        return res.status(503).json({ message: 'Database unavailable' });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
        return res.status(404).json({ message: 'Product not found' });
    }

    await product.deleteOne();
    return res.json({ message: 'Product removed', id: req.params.id });
};

module.exports = {
    getProducts,
    getAllProductsAdmin,
    createProduct,
    updateProduct,
    deleteProduct,
};
