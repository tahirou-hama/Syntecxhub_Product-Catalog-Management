import mongoose from 'mongoose';

const connectDB = async () => {
    try {
        const isTestEnvironment = process.env.NODE_ENV === 'test';

        const mongoUri = isTestEnvironment
            ? process.env.MONGODB_TEST_URI
            : process.env.MONGODB_URI;

        if (!mongoUri) {
            throw new Error(
                isTestEnvironment
                    ? 'MONGODB_TEST_URI is required for automated tests.'
                    : 'MONGODB_URI is not defined in environment variables.'
            );
        }

        // Automated tests may only connect to explicitly approved databases.
        if (isTestEnvironment) {
            let databaseName;

            try {
                databaseName = decodeURIComponent(
                    new URL(mongoUri).pathname.slice(1).split('/')[0]
                );
            } catch {
                throw new Error('MONGODB_TEST_URI is not a valid MongoDB URI.');
            }

            const allowedTestDatabases = [
                'product_catalog_test',
                'product_catalog_e2e',
            ];

            if (!allowedTestDatabases.includes(databaseName)) {
                throw new Error(
                    'Automated tests can only connect to product_catalog_test or product_catalog_e2e.'
                );
            }
        }

        const connection = await mongoose.connect(mongoUri, {
            serverSelectionTimeoutMS: 10000,
        });

        console.log(`MongoDB connected: ${connection.connection.host}`);
        console.log(`Database: ${connection.connection.name}`);
    } catch (error) {
        console.error('MongoDB connection failed:', error.message);
        throw error;
    }
};

export default connectDB;
