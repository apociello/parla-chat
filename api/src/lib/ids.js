// Postgres Int columns go up to 2147483647: a bigger number would make Prisma throw (a 500)
const MAX_INT = 2_147_483_647;

// A valid id for our tables: a whole number from 1 to MAX_INT
export const isValidId = (value) => Number.isInteger(value) && value >= 1 && value <= MAX_INT;
