/**
 * Response formatting middleware
 */
const responseFormatter = (req, res, next) => {
  // Store the original json method
  res.json = (function (json) {
    return function (data) {
      // If the response already has a proper structure, don't modify it
      if (data && typeof data === 'object' && ('success' in data || 'statusCode' in data)) {
        return json.call(this, data);
      }

      // Otherwise, wrap the data in a standard format
      const response = {
        success: true,
        statusCode: res.statusCode || 200,
        data,
      };

      return json.call(this, response);
    };
  })(res.json);

  next();
};

module.exports = responseFormatter;
