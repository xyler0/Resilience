function normalizeDocument(card) {
  return card?._doc || card;
}

function serializeCreatorCard(card, options = {}) {
  const data = normalizeDocument(card);
  const response = {
    id: data._id,
    title: data.title,
    description: data.description,
    slug: data.slug,
    creator_reference: data.creator_reference,
    links: data.links || [],
    service_rates: data.service_rates,
    status: data.status,
    access_type: data.access_type,
    created: data.created,
    updated: data.updated,
    deleted: data.deleted === undefined ? null : data.deleted,
  };

  if (options.includeAccessCode) {
    response.access_code = data.access_code || null;
  }

  if (!response.description) {
    delete response.description;
  }

  if (!response.service_rates || !response.service_rates.currency) {
    delete response.service_rates;
  }

  return response;
}

module.exports = serializeCreatorCard;
