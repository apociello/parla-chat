process.loadEnvFile();

// Tests delete rows, so stop before touching anything if they could reach the real database
const { TEST_DATABASE_URL, DATABASE_URL } = process.env;

if (!TEST_DATABASE_URL || TEST_DATABASE_URL === DATABASE_URL) {
  throw new Error('TEST_DATABASE_URL must be set and different from DATABASE_URL');
}
