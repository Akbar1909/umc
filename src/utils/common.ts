export const createSafeJson = (raw: string) => {
  try {
    return JSON.parse(raw);
  } catch (err) {
    console.warn("⚠️ Response is NOT JSON. Using text fallback.");
    return { message: raw };
  }
};

/**
 * Cleans and formats a user-provided phone number string by:
 * - Removing all non-numeric characters.
 * - Removing the leading '8' if it exists.
 *
 * @param {string} phoneNumber - The phone number string to clean.
 * @returns {string} - The cleaned phone number string, with all non-numeric characters removed and the leading '8' removed (if present).
 */
export const cleanPhoneNumber = (phone: string) =>
  phone.replace(/[^\d]/g, "").replace(/^8/, "");

/**
 * Extracts all numeric characters from a given input string.
 * If the input is null or undefined, an empty string is returned.
 *
 * @param {string|null|undefined} input - The input string from which to extract numbers.
 * @returns {string} A string containing only the numeric characters from the input.
 *                  If the input is null or undefined, returns an empty string.
 */
export const extractNumbers = (input: string | null | undefined): string => {
  if (!input) {
    return "";
  }
  return input.replace(/\D/g, "");
};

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

// Use the function statement to implement the overloads correctly.
export function removeSpaces(
  str: string | number,
  convertToNumber: true
): string | number;

export function removeSpaces(
  str: string | number,
  convertToNumber?: false
): string;

export function removeSpaces(
  str: string | number,
  convertToNumber: boolean = false
) {
  try {
    if (str === "" || (typeof str === "string" && str.trim() === "")) {
      throw new Error("Input cannot be an empty string");
    }

    let strValue: string;

    // Convert number input to string
    if (typeof str === "number") {
      strValue = str.toString();
    } else if (typeof str === "string") {
      strValue = str;
    } else {
      throw new Error("Input is not a string or number");
    }

    // Remove all spaces
    const noSpaces = strValue.replace(/\s+/g, "");

    // Replace commas with periods if `convertToNumber` is true
    if (convertToNumber) {
      const normalizedString = noSpaces.replace(/,/g, ".");

      const potentialNumber = Number(normalizedString);
      return isNaN(potentialNumber) ? noSpaces : potentialNumber;
    }

    // Return the result as a string without spaces
    return noSpaces;
  } catch (error) {
    return "";
  }
}

/**
 * Formats a number or numeric string by adding spaces as thousand separators.
 * Supports an optional placeholder for invalid inputs and allows specifying decimal places for fractional parts.
 *
 * @param {number | string | null | undefined} input - The number or string to format, which can be null or undefined.
 * @param {any} [placeholder] - An optional placeholder to return if the input is invalid.
 * @param {number} [fractionalPartDecimals] - The number of decimal places to format the fractional part to.
 * @returns {string} The formatted string with spaces as thousand separators and optionally formatted fractional part.
 *                  Returns the placeholder or 'Invalid input' if the input is invalid.
 */

export const formatWithSpaces = (
  input: number | string | null | undefined,
  placeholder: any = "-",
  fractionalPartDecimals?: number
): string => {
  // Handle null and undefined
  if (input === null || input === undefined) {
    return placeholder || "Invalid input";
  }

  // Convert the input to a string if it's a number
  const numStr = typeof input === "number" ? input.toString() : input;

  // Ensure the input is a valid number-like string
  if (isNaN(Number(numStr))) {
    return placeholder || "Invalid input";
  }

  // Split into integer and fractional parts
  const [integerPart, fractionalPart] = numStr?.split(".");

  // Reverse the integer part for easier grouping
  const reversedIntegerPart = integerPart?.split("").reverse().join("");

  // Group digits into chunks of 3
  const groupedIntegerPart =
    reversedIntegerPart.match(/.{1,3}/g)?.join(" ") || "";

  // Reverse back to original order
  const formattedIntegerPart = groupedIntegerPart?.split("").reverse().join("");

  // Format the fractional part
  const formattedFractionalPart = fractionalPart
    ? fractionalPartDecimals !== undefined
      ? fractionalPart.padEnd(fractionalPartDecimals, "0")
      : fractionalPart
    : fractionalPartDecimals !== undefined
    ? "0".padEnd(fractionalPartDecimals, "0")
    : "";

  // Combine the integer and fractional parts
  return formattedFractionalPart
    ? `${formattedIntegerPart}.${String(formattedFractionalPart).slice(
        0,
        fractionalPartDecimals
      )}`
    : formattedIntegerPart;
};
