import dotenv from 'dotenv';
import mongoose from 'mongoose';

import connectDB from '../config/db.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';

dotenv.config();

const seedCategories = async () => {
    try {
        await connectDB();

        // Ensure the category indexes exist before inserting records.
        await Category.init();

        // Retrieve the category names currently used by products.
        const productCategories = await Product.distinct('category');

        // Remove empty values and deduplicate names caseinsensitively.
        const uniqueCategories = [
            ...new Map(
                productCategories
                    .filter((name) => typeof name === 'string' && name.trim())
                    .map((name) => [name.trim().toLowerCase(), name.trim()])
            ).values(),
        ];

        let createdCount = 0;

        for (const name of uniqueCategories) {
            const result = await Category.updateOne(
                { name },
                {
                    $setOnInsert: {
                        name,
                        description: '',
                    },
                },
                {
                    upsert: true,
                    collation: { locale: 'en', strength: 2 },
                }
            );

            if (result.upsertedCount > 0) {
                createdCount += 1;
                console.log(`Created category: ${name}`);
            } else {
                console.log(`Category already exists: ${name}`);
            }
        }

        console.log('\nCategory migration completed successfully.');
        console.log(`Categories found: ${uniqueCategories.length}`);
        console.log(`Categories created: ${createdCount}`);
    } catch (error) {
        console.error('Category migration failed:', error);
        process.exitCode = 1;
    } finally {
        await mongoose.connection.close();
    }
};

seedCategories();