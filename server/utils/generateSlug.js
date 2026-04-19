const slugify = require('slug');

const generateSlug = (string) => {
  return slugify(string, { lower: true });
};

module.exports = generateSlug;
