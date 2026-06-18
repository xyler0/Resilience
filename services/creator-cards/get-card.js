const { throwAppError } = require('@app-core/errors');
const { appLogger } = require('@app-core/logger');
const CreatorCardRepository = require('@app/repository/creator-card');
const { CreatorCardMessages } = require('@app/messages');
const serializeCreatorCard = require('./serialize-card');

async function getCard(serviceData) {
  const { slug, access_code: accessCode } = serviceData;
  const card = await CreatorCardRepository.findOne({ query: { slug, deleted: null } });

  appLogger.info({ slug }, 'creator-card-retrieve-attempt');

  if (!card) {
    throwAppError(CreatorCardMessages.CARD_NOT_FOUND, 'NF01');
  }

  if (card.status === 'draft') {
    throwAppError(CreatorCardMessages.CARD_NOT_FOUND, 'NF02');
  }

  if (card.access_type === 'private' && !accessCode) {
    throwAppError(CreatorCardMessages.PRIVATE_ACCESS_CODE_REQUIRED, 'AC03');
  }

  if (card.access_type === 'private' && accessCode !== card.access_code) {
    throwAppError(CreatorCardMessages.INVALID_ACCESS_CODE, 'AC04');
  }

  return {
    status: 'success',
    message: 'Creator Card Retrieved Successfully.',
    data: serializeCreatorCard(card),
  };
}

module.exports = getCard;
