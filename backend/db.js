const mysql = require('mysql2/promise');
const callbackMysql = require('mysql2');

function getDatabaseConfig(includeDatabase = true) {
  const host = process.env.MYSQL_HOST || '127.0.0.1';
  const config = {
    host,
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER || 'safequiz',
    password: process.env.MYSQL_PASSWORD || '',
    charset: 'utf8mb4'
  };
  const isLoopbackHost = ['127.0.0.1', 'localhost', '::1'].includes(host.toLowerCase());
  if (process.env.NODE_ENV !== 'production' && isLoopbackHost) {
    config.allowPublicKeyRetrieval = true;
  }
  if (includeDatabase) config.database = process.env.MYSQL_DATABASE || 'safe_quiz';
  return config;
}

const pool = mysql.createPool({
  ...getDatabaseConfig(),
  waitForConnections: true,
  connectionLimit: Number(process.env.MYSQL_CONNECTION_LIMIT || 10),
  queueLimit: 0,
  dateStrings: false,
  timezone: 'Z'
});

const sessionPool = callbackMysql.createPool({
  ...getDatabaseConfig(),
  waitForConnections: true,
  connectionLimit: Number(process.env.MYSQL_CONNECTION_LIMIT || 10),
  queueLimit: 0,
  timezone: 'Z'
});

module.exports = { getDatabaseConfig, pool, sessionPool };
