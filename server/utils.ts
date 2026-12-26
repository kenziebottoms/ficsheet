/** Return a valid positive integer or false given a string? id. */
export const validateId = (id?: string) => {
  console.log(`validating entry ID ${id}`);
  if (!id) {
    return false;
  }
  const parsedId = parseInt(id, 10);
  return parsedId ? parsedId : false;
};

/** Return a parsed valid positive integer or false given a string? number. */
export const validateYear = (year?: string | number | null): number | false => {
  if (!year) return false;
  const parsedYear = parseInt(`${year}`, 10);
  // falsy check covers null, undefined, NaN, 0, negative values
  if (!parsedYear || parsedYear > 2100 || parsedYear < 1900) {
    console.log(`invalid year ${year}`);
    return false;
  }
  return parsedYear;
};
