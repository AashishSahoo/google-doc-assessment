// Local MongoDB for development, no install needed. Data is kept in .data/
import { mkdirSync } from 'node:fs';
import { MongoMemoryServer } from 'mongodb-memory-server';

mkdirSync('.data', { recursive: true });
const mongo = await MongoMemoryServer.create({ instance: { port: 27017, dbPath: '.data', storageEngine: 'wiredTiger' } });
console.log(`MongoDB ready at ${mongo.getUri()}`);
