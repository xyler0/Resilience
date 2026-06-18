const { createHandler } = require('@app-core/server');
const deleteCard = require('@app/services/creator-cards/delete-card');

module.exports = createHandler({
  path: '/creator-cards/:slug',
  method: 'delete',
  middlewares: [],
  async handler(rc, helpers) {
    const response = await deleteCard({
      slug: rc.params.slug,
      body: rc.body,
    });

    return {
      status: helpers.http_statuses.HTTP_200_OK,
      message: response.message,
      data: response.data,
    };
  },
});
