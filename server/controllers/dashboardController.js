import Product from '../models/Product.js';
import Category from '../models/Category.js';

const LOW_STOCK_THRESHOLD = 10;

export const getDashboardStats = async (req, res) => {
    try {
        // Calculate overall product and inventory statistics.
        const [summary] = await Product.aggregate([
            {
                $group: {
                    _id: null,

                    totalProducts: {
                        $sum: 1,
                    },

                    totalInventoryUnits: {
                        $sum: '$stock',
                    },

                    totalInventoryValue: {
                        $sum: {
                            $multiply: ['$price', '$stock'],
                        },
                    },

                    averagePrice: {
                        $avg: '$price',
                    },

                    lowStockProducts: {
                        $sum: {
                            $cond: [
                                {
                                    $and: [
                                        { $gt: ['$stock', 0] },
                                        { $lte: ['$stock', LOW_STOCK_THRESHOLD] },
                                    ],
                                },
                                1,
                                0,
                            ],
                        },
                    },

                    outOfStockProducts: {
                        $sum: {
                            $cond: [
                                { $eq: ['$stock', 0] },
                                1,
                                0,
                            ],
                        },
                    },
                },
            },
            {
                $project: {
                    _id: 0,
                    totalProducts: 1,
                    totalInventoryUnits: 1,
                    totalInventoryValue: {
                        $round: ['$totalInventoryValue', 2],
                    },
                    averagePrice: {
                        $round: [
                            { $ifNull: ['$averagePrice', 0] },
                            2,
                        ],
                    },
                    lowStockProducts: 1,
                    outOfStockProducts: 1,
                },
            },
        ]);

        // Start with registered categories so categories without products
        // are also included in the dashboard.
        const categories = await Category.aggregate([
            {
                $lookup: {
                    from: Product.collection.name,
                    localField: 'name',
                    foreignField: 'category',
                    as: 'products',
                },
            },
            {
                $project: {
                    _id: 0,
                    category: '$name',

                    productCount: {
                        $size: '$products',
                    },

                    inventoryUnits: {
                        $reduce: {
                            input: '$products',
                            initialValue: 0,
                            in: {
                                $add: ['$$value', '$$this.stock'],
                            },
                        },
                    },

                    inventoryValue: {
                        $round: [
                            {
                                $reduce: {
                                    input: '$products',
                                    initialValue: 0,
                                    in: {
                                        $add: [
                                            '$$value',
                                            {
                                                $multiply: [
                                                    '$$this.price',
                                                    '$$this.stock',
                                                ],
                                            },
                                        ],
                                    },
                                },
                            },
                            2,
                        ],
                    },
                },
            },
            {
                $sort: {
                    productCount: -1,
                    category: 1,
                },
            },
        ]).collation({
            locale: 'en',
            strength: 2,
        });

        // Provide zero values when the catalog contains no products.
        const stats = summary || {
            totalProducts: 0,
            totalInventoryUnits: 0,
            totalInventoryValue: 0,
            averagePrice: 0,
            lowStockProducts: 0,
            outOfStockProducts: 0,
        };

        return res.status(200).json({
            success: true,
            stats: {
                ...stats,
                totalCategories: categories.length,
                categories,
            },
        });
    } catch (error) {
        console.error('Dashboard statistics error:', error);

        return res.status(500).json({
            success: false,
            message: 'Unable to retrieve dashboard statistics.',
        });
    }
};