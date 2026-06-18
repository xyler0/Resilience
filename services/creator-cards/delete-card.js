const validator = require('@app-core/validator');
const { throwAppError } = require('@app-core/errors');
const { appLogger } = require('@app-core/logger');
const CreatorCardRepository = require('@app/repository/creator-card');
const { CreatorCardMessages } = require('@app/messages');
const serializeCreatorCard = require('./serialize-card');

const deleteCardSpec = `root {
  creator_reference string<trim|length:20>
}`;

const parsedDeleteCardSpec = validator.parse(deleteCardSpec);

async function deleteCard(serviceData) {
  const data = validator.validate(serviceData.body, parsedDeleteCardSpec);
  const card = await CreatorCardRepository.findOne({
    query: {
      slug: serviceData.slug,
      creator_reference: data.creator_reference,
      deleted: null,
    },
  });

  appLogger.info({ slug: serviceData.slug }, 'creator-card-delete-attempt');

  if (!card) {
    throwAppError(CreatorCardMessages.CARD_NOT_FOUND, 'NF01');
  }

  const deleted = Date.now();
  await CreatorCardRepository.updateOne({
    query: { slug: serviceData.slug, creator_reference: data.creator_reference, deleted: null },
    updateValues: { deleted },
  });

  return {
    status: 'success',
    message: 'Creator Card Deleted Successfully.',
    data: serializeCreatorCard(
      {
        ...card,
        updated: deleted,
        deleted,
      },
      { includeAccessCode: true }
    ),
  };
}

module.exports = deleteCard;
