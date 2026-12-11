/**
 * APIFeatures — chainable query builder for Mongoose.
 *
 * Usage:
 *   const features = new APIFeatures(Model.find(), req.query)
 *     .search(['title', 'description'])
 *     .filter()
 *     .sort()
 *     .paginate(page, limit);
 *   const results = await features.query;
 */
class APIFeatures {
  constructor(query, queryString) {
    this.query = query;
    this.queryString = queryString;
  }

  /**
   * search(fields[])
   * If req.query.keyword exists and a text index is defined on the model,
   * uses $text search. Otherwise falls back to regex on each field.
   */
  search(fields = []) {
    const keyword = this.queryString.keyword;
    if (keyword) {
      // Try text index first; callers should ensure the model has a text index
      const textQuery = { $text: { $search: keyword } };
      // Fallback: regex across provided fields
      const regexQuery =
        fields.length > 0
          ? {
              $or: fields.map((field) => ({
                [field]: { $regex: keyword, $options: 'i' },
              })),
            }
          : {};

      this.query = this.query.or
        ? this.query.or([textQuery, regexQuery])
        : this.query.find(regexQuery);
    }
    return this;
  }

  /**
   * filter()
   * Strips pagination/sort/keyword from query params and applies MongoDB comparison operators.
   */
  filter() {
    const queryObj = { ...this.queryString };
    const excludeFields = ['page', 'limit', 'sort', 'keyword', 'fields'];
    excludeFields.forEach((field) => delete queryObj[field]);

    // Convert gte/gt/lte/lt to MongoDB operators
    let queryStr = JSON.stringify(queryObj);
    queryStr = queryStr.replace(/\b(gte|gt|lte|lt)\b/g, (match) => `$${match}`);

    this.query = this.query.find(JSON.parse(queryStr));
    return this;
  }

  /**
   * sort()
   * Sorts by req.query.sort (comma-separated fields) or defaults to -createdAt.
   */
  sort() {
    if (this.queryString.sort) {
      const sortBy = this.queryString.sort.split(',').join(' ');
      this.query = this.query.sort(sortBy);
    } else {
      this.query = this.query.sort('-createdAt');
    }
    return this;
  }

  /**
   * paginate(defaultPage, defaultLimit)
   * Applies skip/limit based on req.query.page and req.query.limit.
   */
  paginate(defaultPage = 1, defaultLimit = 10) {
    const page = Math.max(1, parseInt(this.queryString.page, 10) || defaultPage);
    const limit = Math.min(100, parseInt(this.queryString.limit, 10) || defaultLimit);
    const skip = (page - 1) * limit;

    this.query = this.query.skip(skip).limit(limit);
    this.page = page;
    this.limit = limit;
    return this;
  }
}

module.exports = APIFeatures;
