require('dotenv').config({ quiet: true });

const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log('================================');
            console.log('AssetVault Backend Server');
            console.log(`Environment: ${process.env.NODE_ENV}`);
            console.log(`Server running on port ${PORT}`);
            console.log(`URL: http://localhost:${PORT}`);
            console.log('================================');
        });

    } catch (error) {
        console.error('AssetVault server startup failed');
        console.error(`Error type: ${error.name}`);
        process.exit(1);
    }
};

startServer();