const validator = require('@app-core/validator');
const { throwAppError } = require('@app-core/errors');
const { appLogger } = require('@app-core/logger');
const CreatorCardRepository = require('@app/repository/creator-card');
const { CreatorCardMessages } = require('@app/messages');
const serializeCreatorCard = require('./serialize-card');
const {
  appendSlugSuffix,
  createSlugBase,
  validateBusinessFields,
} = require('./helpers');

const createCardSpec = `root {
  title string<trim|lengthBetween:3,100>
  description? string<trim|maxLength:500>
  slug? string<trim|lengthBetween:5,50>
  creator_reference string<trim|length:20>
  links[]? {
    title string<trim|lengthBetween:1,100>
    url string<trim|maxLength:200>
  }
  service_rates? {
    currency string(NGN|USD|GBP|GHS)
    rates[] {
      name string<trim|lengthBetween:3,100>
      description string<trim|maxLength:250>
      amount number<min:1>
    }
  }
  status string(draft|published)
  access_type? string(public|private)
  access_code? string<trim|length:6>
}`;

const parsedCreateCardSpec = validator.parse(createCardSpec);

async function findActiveCardBySlug(slug) {
  return CreatorCardRepository.findOne({ query: { slug, deleted: null } });
}

async function resolveSlug(data) {
  let { slug } = data;
  const clientProvidedSlug = !!slug;

  if (!slug) {
    slug = createSlugBase(data.title);
  }

  const existingCard = await findActiveCardBySlug(slug);

  if (clientProvidedSlug && existingCard) {
    throwAppError(CreatorCardMessages.SLUG_TAKEN, 'SL02');
  }

  if (!clientProvidedSlug && (slug.length < 5 || existingCard)) {
    let isUnique = false;

    while (!isUnique) {
      slug = appendSlugSuffix(slug);
      // eslint-disable-next-line no-await-in-loop
      const suffixConflict = await findActiveCardBySlug(slug);
      isUnique = !suffixConflict;
    }
  }

  return slug;
}

async function createCard(serviceData, options = {}) {
  const data = validator.validate(serviceData, parsedCreateCardSpec);
  appLogger.info({ slug: data.slug, title: data.title }, 'creator-card-create-validation-complete');

  validateBusinessFields(data);

  const slug = await resolveSlug(data);
  const createData = {
    ...data,
    slug,
    links: data.links || [],
    access_type: data.access_type || 'public',
    access_code: data.access_type === 'private' ? data.access_code : null,
    deleted: null,
  };

  try {
    const createdCard = await CreatorCardRepository.create(createData, options);

    return {
      status: 'success',
      message: 'Creator Card Created Successfully.',
      data: serializeCreatorCard(createdCard, { includeAccessCode: true }),
    };
  } catch (error) {
    if (error.isApplicationError && error.errorCode === 'DUPLICATE_RECORD') {
      throwAppError(CreatorCardMessages.SLUG_TAKEN, 'SL02');
    }

    throw error;
  }
}

module.exports = createCard;
