const { expect } = require('chai');
const serializeCreatorCard = require('./serialize-card');

describe('serializeCreatorCard', () => {
  it('maps _id to id and hides access_code by default', () => {
    const response = serializeCreatorCard({
      _id: '01JG8XYZA2B3C4D5E6F7G8H9J0',
      title: 'George Cooks',
      slug: 'george-cooks',
      creator_reference: 'crt_8f2k1m9x4p7w3q5z',
      links: [],
      service_rates: {
        currency: 'NGN',
        rates: [
          {
            _id: 'nested-rate-id',
            name: 'IG Story Post',
            description: 'One story mention',
            amount: 5000000,
          },
        ],
      },
      status: 'published',
      access_type: 'private',
      access_code: 'A1B2C3',
      created: 1767052800000,
      updated: 1767052800000,
      deleted: null,
    });

    expect(response).to.include({
      id: '01JG8XYZA2B3C4D5E6F7G8H9J0',
      title: 'George Cooks',
      slug: 'george-cooks',
    });
    expect(response).not.to.have.property('_id');
    expect(response).not.to.have.property('access_code');
    expect(response.service_rates.rates[0]).not.to.have.property('_id');
  });

  it('includes access_code when requested for creator-facing responses', () => {
    const response = serializeCreatorCard(
      {
        _id: '01JG8XYZA2B3C4D5E6F7G8H9J0',
        title: 'VIP Rate Card',
        slug: 'vip-rate-card',
        creator_reference: 'crt_x9y8z7w6v5u4t3s2',
        links: [],
        status: 'published',
        access_type: 'private',
        access_code: 'A1B2C3',
        created: 1767052800000,
        updated: 1767052800000,
        deleted: null,
      },
      { includeAccessCode: true }
    );

    expect(response.access_code).to.equal('A1B2C3');
  });
});
