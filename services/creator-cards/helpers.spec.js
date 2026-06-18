const { expect } = require('chai');
const { createSlugBase, isAllowedSlug } = require('./helpers');

describe('creator card helpers', () => {
  it('creates slug bases from titles', () => {
    expect(createSlugBase('Ada Designs Things')).to.equal('ada-designs-things');
    expect(createSlugBase('  Chef George! Cooks  ')).to.equal('chef-george-cooks');
  });

  it('validates slug characters', () => {
    expect(isAllowedSlug('george-cooks_2026')).to.equal(true);
    expect(isAllowedSlug('george cooks')).to.equal(false);
    expect(isAllowedSlug('george/cooks')).to.equal(false);
  });
});
