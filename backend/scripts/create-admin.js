require('dotenv').config();
const bcrypt = require('bcryptjs');
const { randomUUID } = require('node:crypto');
const { pool } = require('../db');
const { isValidEmail, normalizeEmail, validatePassword } = require('../validation');

async function prompt(question) {
  return new Promise((resolve) => {
    process.stdout.write(question);
    process.stdin.resume();
    process.stdin.once('data', (data) => resolve(data.toString().trim()));
  });
}

function promptPassword(question) {
  if (!process.stdin.isTTY || typeof process.stdin.setRawMode !== 'function') {
    return Promise.reject(new Error('Run this command in an interactive terminal so the password can be hidden.'));
  }
  return new Promise((resolve, reject) => {
    process.stdout.write(question);
    process.stdin.setEncoding('utf8');
    process.stdin.setRawMode(true);
    process.stdin.resume();
    let value = '';
    const finish = (error) => {
      process.stdin.removeListener('data', onData);
      process.stdin.setRawMode(false);
      process.stdin.pause();
      process.stdout.write('\n');
      if (error) reject(error);
      else resolve(value);
    };
    const onData = (chunk) => {
      for (const character of chunk) {
        if (character === '\u0003') return finish(new Error('Administrator setup cancelled.'));
        if (character === '\r' || character === '\n') return finish();
        if (character === '\u0008' || character === '\u007f') {
          value = Array.from(value).slice(0, -1).join('');
        } else {
          value += character;
        }
      }
    };
    process.stdin.on('data', onData);
  });
}

async function createAdmin() {
  const name = await prompt('Administrator name: ');
  const email = normalizeEmail(await prompt('Administrator email: '));
  const password = await promptPassword('Administrator password (8+ characters, letters and numbers): ');
  const passwordError = validatePassword(password);
  if (!name || name.length > 120) throw new Error('Enter a name between 1 and 120 characters.');
  if (!isValidEmail(email)) throw new Error('Enter a valid email address.');
  if (passwordError) throw new Error(passwordError);

  const passwordHash = await bcrypt.hash(password, 12);
  const userId = randomUUID();
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [schools] = await connection.execute('SELECT id FROM schools WHERE slug = ? LIMIT 1', ['default-school']);
    if (!schools.length) throw new Error('Run the database migration before creating an administrator.');
    await connection.execute(
      'INSERT INTO users (id, name, email, password_hash, role, status) VALUES (?, ?, ?, ?, ?, ?)',
      [userId, name, email, passwordHash, 'admin', 'active']
    );
    await connection.execute(
      'INSERT INTO school_memberships (school_id, user_id, role) VALUES (?, ?, ?)',
      [schools[0].id, userId, 'admin']
    );
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
  console.log(`Administrator account created for ${email}.`);
}

createAdmin()
  .catch((error) => {
    console.error(`Could not create administrator: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
