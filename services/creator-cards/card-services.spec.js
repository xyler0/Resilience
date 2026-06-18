const { expect } = require('chai');
const { MockModelStubs } = require('@app/mock-models');
const createCard = require('./create-card');
const getCard = require('./get-card');
const deleteCard = require('./delete-card');

function configureCreatorCardStub(config) {
  return MockModelStubs.CreatorCard.configureStubs(config);
}

describe('creator card services', () => {
  it('creates a public card with a generated slug', async () => {
    const findStub = configureCreatorCardStub({ method: 'findOne', mockNull: true });

    try {
      const response = await createCard({
        title: 'Ada Designs Things',
        creator_reference: 'crt_a1b2c3d4e5f6g7h8',
        status: 'published',
      });

      expect(response).to.include({
        status: 'success',
        message: 'Creator Card Created Successfully.',
      });
      expect(response.data).to.include({
        slug: 'ada-designs-things',
        access_type: 'public',
        access_code: null,
      });
      expect(response.data).to.have.property('id');
      expect(response.data).not.to.have.property('_id');
    } finally {
      findStub.revert();
    }
  });

  it('rejects duplicate client-provided slugs', async () => {
    const findStub = configureCreatorCardStub({
      method: 'findOne',
      docConfig: {
        slug: 'george-cooks',
        deleted: null,
      },
    });

    try {
      let error;

      try {
        await createCard({
          title: 'George Cooks',
          slug: 'george-cooks',
          creator_reference: 'crt_8f2k1m9x4p7w3q5z',
          status: 'published',
        });
      } catch (caughtError) {
        error = caughtError;
      }

      expect(error).to.include({
        isApplicationError: true,
        errorCode: 'SL02',
        message: 'Slug is already taken',
      });
    } finally {
      findStub.revert();
    }
  });

  it('requires an access code for private card retrieval', async () => {
    const findStub = configureCreatorCardStub({
      method: 'findOne',
      docConfig: {
        slug: 'vip-rate-card',
        status: 'published',
        access_type: 'private',
        access_code: 'A1B2C3',
        deleted: null,
      },
    });

    try {
      let error;

      try {
        await getCard({ slug: 'vip-rate-card' });
      } catch (caughtError) {
        error = caughtError;
      }

      expect(error).to.include({
        isApplicationError: true,
        errorCode: 'AC03',
      });
    } finally {
      findStub.revert();
    }
  });

  it('soft deletes a creator card', async () => {
    const findStub = configureCreatorCardStub({
      method: 'findOne',
      docConfig: {
        slug: 'george-cooks',
        creator_reference: 'crt_8f2k1m9x4p7w3q5z',
        status: 'published',
        access_type: 'public',
        access_code: null,
        deleted: null,
      },
    });
    const updateStub = configureCreatorCardStub({ method: 'updateOne' });

    try {
      const response = await deleteCard({
        slug: 'george-cooks',
        body: {
          creator_reference: 'crt_8f2k1m9x4p7w3q5z',
        },
      });

      expect(response).to.include({
        status: 'success',
        message: 'Creator Card Deleted Successfully.',
      });
      expect(response.data.deleted).to.be.a('number');
      expect(updateStub.mockedDoc.wasInvoked).to.equal(true);
    } finally {
      findStub.revert();
      updateStub.revert();
    }
  });
});
