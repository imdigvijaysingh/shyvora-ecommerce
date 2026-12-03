const mongoose = require('mongoose');

const cmsContentSchema = new mongoose.Schema(
    {
        key: {
            type: String,
            required: true,
            unique: true,
            default: 'storefront',
        },
        brandName: { type: String, default: 'SHYVORA' },
        brandSubtitle: { type: String, default: 'TECHNOLOGIES' },
        whatsappNumber: { type: String, default: '919876543210' },
        gstRate: { type: Number, default: 18 },
        announcement: {
            enabled: { type: Boolean, default: false },
            text: { type: String, default: '' },
        },
        hero: {
            eyebrow: { type: String, default: '' },
            titleLine1: { type: String, default: '' },
            titleHighlight: { type: String, default: '' },
            description: { type: String, default: '' },
            primaryCtaText: { type: String, default: '' },
            primaryCtaLink: { type: String, default: '/products' },
            secondaryCtaText: { type: String, default: '' },
            secondaryCtaLink: { type: String, default: '/track' },
        },
        featuredSection: {
            eyebrow: { type: String, default: '' },
            title: { type: String, default: '' },
            subtitle: { type: String, default: '' },
            items: [
                {
                    id: String,
                    badge: String,
                    badgeColor: String,
                    title: String,
                    subtitle: String,
                    description: String,
                    price: String,
                    bgColor: String,
                    note: String,
                    img: String,
                },
            ],
        },
        promoBanners: [
            {
                id: String,
                title: String,
                subtitle: String,
                ctaText: String,
                ctaLink: String,
                theme: String,
            },
        ],
    },
    { timestamps: true }
);

const CmsContent = mongoose.model('CmsContent', cmsContentSchema);

module.exports = CmsContent;
