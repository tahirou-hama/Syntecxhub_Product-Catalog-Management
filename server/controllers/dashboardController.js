import Product from '../models/Product.js';

const LOW_STOCK_THRESHOLD = 10;

export const getDashboardStats = async (req, res) => {
    try {
        const [result] = await Product.aggregate([
            {
                $facet: {
                    summary: [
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
                                                    {$gt: ['$stock', 0]},
                                                    {$lte: ['$stock', LOW_STOCK_THRESHOLD]},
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
                                            { $eq: ['$stock', 0]},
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
                                    $round: ['$averagePrice', 2],
                                },
                                lowStockProducts: 1,
                                outOfStockProducts: 1,
                            },
                        },
                    ],

                    categories: [
                        {
                            $group: {
                                _id: '$category',
                                productCount: { $sum: 1 },
                                inventoryUnits: { $sum: '$stock' },
                                inventoryValue: {
                                    $sum: {
                                        $multiply: ['$price', '$stock'],
                                    },
                                },
                            },
                        },
                        {
                            $project: {
                                _id: 0,
                                category: '$_id',
                                productCount: 1,
                                inventoryUnits: 1,
                                inventoryValue: {
                                    $round: ['$inventoryValue', 2],
                                },
                            },
                        },
                        {
                            $sort: {
                                productCount: -1,
                                category: 1,
                            },
                        },
                    ],
                },
            },
        ]);

        const summary = result?.summary?.[0] || {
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
                ...summary,
                categories: result?.categories || [],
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