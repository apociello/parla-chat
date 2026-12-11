// Max value of a Postgres Int
const MAX_INT = 2_147_483_647;

export const isValidId = (value) => Number.isInteger(value) && value >= 1 && value <= MAX_INT;
