export const isValidId = (value) => {
  if (
    value === undefined ||
    value === null ||
    value === ""
  ) {
    return false;
  }

  const id = Number(value);

  return Number.isInteger(id) && id > 0;
};

export const parseId = (value) => {
  if (!isValidId(value)) {
    return null;
  }

  return Number(value);
};