const mongoose = require('mongoose');
const CmsContent = require('../models/CmsContent');
const { defaultCmsContent } = require('../data/defaultCatalog');

function isDbConnected() {
    return mongoose.connection.readyState === 1;
}

const getCmsContent = async (req, res) => {
    if (!isDbConnected()) {
        return res.status(503).json({ message: 'Database unavailable' });
    }

    let doc = await CmsContent.findOne({ key: 'storefront' });
    if (!doc) {
        doc = await CmsContent.create(defaultCmsContent);
    }

    return res.json(doc);
};

const updateCmsContent = async (req, res) => {
    if (!isDbConnected()) {
        return res.status(503).json({ message: 'Database unavailable' });
    }

    const payload = { ...req.body, key: 'storefront' };
    const updated = await CmsContent.findOneAndUpdate(
        { key: 'storefront' },
        payload,
        { new: true, upsert: true, runValidators: true }
    );

    return res.json(updated);
};

module.exports = {
    getCmsContent,
    updateCmsContent,
};
