const { randomBytes } = require('@app-core/randomness');
const { throwAppError } = require('@app-core/errors');
const { CreatorCardMessages } = require('@app/messages');

function isAlphaNumeric(value) {
  let valid = !!value;

  for (let index = 0; valid && index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    const isNumber = code >= 48 && code <= 57;
    const isUpper = code >= 65 && code <= 90;
    const isLower = code >= 97 && code <= 122;

    valid = isNumber || isUpper || isLower;
  }

  return valid;
}

function isAllowedSlug(value) {
  let valid = !!value;

  for (let index = 0; valid && index < value.length; index += 1) {
    const character = value[index];
    const code = value.charCodeAt(index);
    const isNumber = code >= 48 && code <= 57;
    const isUpper = code >= 65 && code <= 90;
    const isLower = code >= 97 && code <= 122;

    valid = isNumber || isUpper || isLower || character === '-' || character === '_';
  }

  return valid;
}

function createSlugBase(title) {
  let slug = '';
  let lastWasHyphen = false;
  const normalizedTitle = title.trim().toLowerCase();

  for (let index = 0; index < normalizedTitle.length; index += 1) {
    const character = normalizedTitle[index];
    const code = normalizedTitle.charCodeAt(index);
    const isNumber = code >= 48 && code <= 57;
    const isLower = code >= 97 && code <= 122;
    const isAllowedSeparator = character === '-' || character === '_';
    const isWhitespace = character === ' ' || character === '\t' || character === '\n';

    if (isNumber || isLower || isAllowedSeparator) {
      slug += character;
      lastWasHyphen = character === '-';
    } else if (isWhitespace && !lastWasHyphen) {
      slug += '-';
      lastWasHyphen = true;
    }
  }

  while (slug.startsWith('-')) {
    slug = slug.slice(1);
  }

  while (slug.endsWith('-')) {
    slug = slug.slice(0, -1);
  }

  return slug;
}

function appendSlugSuffix(slugBase) {
  const base = slugBase || 'card';
  return `${base}-${randomBytes(6)}`;
}

function hasValidUrlScheme(value) {
  return value.startsWith('http://') || value.startsWith('https://');
}

function validateBusinessFields(data) {
  const accessType = data.access_type || 'public';
  const rates = data.service_rates?.rates || [];

  if (data.slug && !isAllowedSlug(data.slug)) {
    throwAppError(
      'slug may only contain letters, numbers, hyphens, and underscores',
      'SPCL_VALIDATION'
    );
  }

  if (accessType === 'private' && !data.access_code) {
    throwAppError(CreatorCardMessages.ACCESS_CODE_REQUIRED, 'AC01');
  }

  if (accessType === 'public' && data.access_code) {
    throwAppError(CreatorCardMessages.ACCESS_CODE_PUBLIC, 'AC05');
  }

  if (data.access_code && !isAlphaNumeric(data.access_code)) {
    throwAppError('access_code must be exactly 6 alphanumeric characters', 'SPCL_VALIDATION');
  }

  (data.links || []).forEach((link) => {
    if (!hasValidUrlScheme(link.url)) {
      throwAppError('links[].url must start with http:// or https://', 'SPCL_VALIDATION');
    }
  });

  if (data.service_rates && !rates.length) {
    throwAppError('service_rates.rates must be a non-empty array', 'SPCL_VALIDATION');
  }

  rates.forEach((rate) => {
    if (!Number.isInteger(rate.amount) || rate.amount < 1) {
      throwAppError('service_rates.rates[].amount must be a positive integer', 'SPCL_VALIDATION');
    }
  });
}

module.exports = {
  appendSlugSuffix,
  createSlugBase,
  isAllowedSlug,
  validateBusinessFields,
};
