const test = require('node:test');
const assert = require('node:assert/strict');
const { getDatabaseConfig } = require('../db');

test('allows MySQL public-key retrieval only for loopback development connections', () => {
  const keys = ['NODE_ENV', 'MYSQL_HOST'];
  const original = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
  try {
    process.env.NODE_ENV = 'development';
    process.env.MYSQL_HOST = '127.0.0.1';
    assert.equal(getDatabaseConfig().allowPublicKeyRetrieval, true);

    process.env.MYSQL_HOST = 'localhost';
    assert.equal(getDatabaseConfig().allowPublicKeyRetrieval, true);

    process.env.MYSQL_HOST = 'db.example.com';
    assert.notEqual(getDatabaseConfig().allowPublicKeyRetrieval, true);

    process.env.NODE_ENV = 'production';
    process.env.MYSQL_HOST = '127.0.0.1';
    assert.notEqual(getDatabaseConfig().allowPublicKeyRetrieval, true);
  } finally {
    for (const key of keys) {
      if (original[key] === undefined) delete process.env[key];
      else process.env[key] = original[key];
    }
  }
});
