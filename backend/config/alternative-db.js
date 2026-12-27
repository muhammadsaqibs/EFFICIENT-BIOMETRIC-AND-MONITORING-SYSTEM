const mongoose = require('mongoose');

const connectAlternativeDB = async () => {
  try {
    const srvUri = process.env.MONGODB_URI;
    if (!srvUri) {
      throw new Error('MONGODB_URI not found in .env');
    }

    // Extract credentials, db, options from SRV URI
    const url = new URL(srvUri);
    const userPass = url.username + ':' + url.password + '@';
    const dbName = url.pathname.slice(1);
    const options = url.search || '?retryWrites=true&w=majority';

    // Direct shards from your DNS resolution
    const shards = 'ac-yrb3qk3-shard-00-00.ypeixya.mongodb.net:27017,ac-yrb3qk3-shard-00-01.ypeixya.mongodb.net:27017,ac-yrb3qk3-shard-00-02.ypeixya.mongodb.net:27017';

    // Standard replica set connection string
    // The replicaSet name from TXT record for ebms-cluster is atlas-j17bma-shard-0
    const standardUri = `mongodb://${userPass}${shards}/${dbName}?ssl=true&authSource=admin&replicaSet=atlas-j17bma-shard-0${options.replace('?retryWrites=true&w=majority', '&retryWrites=true&w=majority') || ''}`;

    console.log('🔄 Alternative URI (SRV bypass):', standardUri.replace(/:(.*?)@/, ':****@'));

    const conn = await mongoose.connect(standardUri);

    console.log('\\n');
    console.log('═══════════════════════════════════════════════════════════');
    console.log('✅ ALTERNATIVE MONGODB (Standard URI) CONNECTED!');
    console.log('═══════════════════════════════════════════════════════════');
    console.log(`📍 Host: ${conn.connection.host}`);
    console.log(`📊 DB: ${conn.connection.name}`);
    console.log('═══════════════════════════════════════════════════════════\\n');
    return conn;
  } catch (error) {
    console.error('\\n');
    console.error('═══════════════════════════════════════════════════════════');
    console.error('❌ Alternative connection FAILED');
    console.error(`Error: ${error.message}`);
    console.error('═══════════════════════════════════════════════════════════\\n');
    return null;
  }
};

module.exports = connectAlternativeDB;
