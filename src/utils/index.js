/**
 * Removes all spaces from the input. If the input is a number, it will be treated as a string.
 * If `convertToNumber` is true and the result is numeric, it converts commas to periods and returns a number.
 * If `convertToNumber` is false or the result is not numeric, it returns the string without spaces.
 * If the input is not a string or number, returns an empty string.
 *
 * @param {string | number} str - The input string or number to remove spaces from.
 * @param {boolean} [convertToNumber=false] - Whether to convert the result to a number if it's numeric.
 * @returns {string | number} - Returns a number if `convertToNumber` is true and the result is numeric, otherwise the string without spaces.
 */
export const removeSpaces = (
  str,
  convertToNumber=false
)=> {
  try {
    if (str === '' || (typeof str === 'string' && str.trim() === '')) {
      throw new Error('Input cannot be an empty string');
    }

    // Convert number input to string
    if (typeof str === 'number') {
      str = str.toString();
    } else if (typeof str !== 'string') {
      throw new Error('Input is not a string or number');
    }

    // Remove all spaces
    let noSpaces = str.replace(/\s+/g, '');

    // Replace commas with periods if `convertToNumber` is true
    if (convertToNumber) {
      noSpaces = noSpaces.replace(/,/g, '.');
      const potentialNumber = Number(noSpaces);
      return isNaN(potentialNumber) ? noSpaces : potentialNumber;
    }

    // Return the result as a string without spaces
    return noSpaces;
  } catch (error) {
    return '';
  }
};