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

        // Never allow automated tests to connect to another database.
        if (isTestEnvironment) {
            let databaseName;

            try {
                databaseName = decodeURIComponent(
                    new URL(mongoUri).pathname.slice(1).split('/')[0]
                );
            } catch {
                throw new Error('MONGODB_TEST_URI is not a valid MongoDB URI.');
            }

            if (databaseName !== 'product_catalog_test') {
                throw new Error(
                    'Automated tests can only connect to product_catalog_test.'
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
