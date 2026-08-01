export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export function validateExpenseInput(payload: unknown): ValidationResult {
  const errors: string[] = [];

  if (typeof payload !== 'object' || payload === null) {
    return { isValid: false, errors: ['Request body must be a JSON object'] };
  }

  const { title, amount, category, date } = payload as Record<string, unknown>;

  if (typeof title !== 'string' || title.trim().length === 0) {
    errors.push('title is required and must be a non-empty string');
  }

  if (typeof amount !== 'number' || Number.isNaN(amount) || amount <= 0) {
    errors.push('amount is required and must be a number greater than 0');
  }

  if (typeof category !== 'string' || category.trim().length === 0) {
    errors.push('category is required and must be a non-empty string');
  }

  if (typeof date !== 'string' || !isValidIsoDate(date)) {
    errors.push('date is required and must be a valid ISO date string');
  }

  return { isValid: errors.length === 0, errors };
}

function isValidIsoDate(value: string): boolean {
  const parsed = new Date(value);
  return !Number.isNaN(parsed.getTime());
}
