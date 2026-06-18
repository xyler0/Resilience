function normalizeDocument(card) {
  return card?._doc || card;
}

function serializeLinks(links = []) {
  if (!Array.isArray(links)) {
    return [];
  }

  return links.map((link) => ({
    title: link.title,
    url: link.url,
  }));
}

function serializeServiceRates(serviceRates) {
  let response;

  if (serviceRates?.currency) {
    response = {
      currency: serviceRates.currency,
      rates: (Array.isArray(serviceRates.rates) ? serviceRates.rates : []).map((rate) => ({
        name: rate.name,
        description: rate.description,
        amount: rate.amount,
      })),
    };
  }

  return response;
}

function serializeCreatorCard(card, options = {}) {
  const data = normalizeDocument(card);
  const response = {
    id: data._id,
    title: data.title,
    description: data.description,
    slug: data.slug,
    creator_reference: data.creator_reference,
    links: serializeLinks(data.links),
    service_rates: serializeServiceRates(data.service_rates),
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
