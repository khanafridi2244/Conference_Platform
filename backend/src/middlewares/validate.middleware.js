import { ApiResponse } from '../utils/apiResponse.js';

export const validate = (schema) => (req, res, next) => {
  try {
    const parsed = schema.safeParse({
      body: req.body,
      query: req.query,
      params: req.params
    });

    if (!parsed.success) {
      const formattedErrors = parsed.error.issues.map(issue => ({
        field: issue.path.join('.'),
        message: issue.message
      }));

      return ApiResponse.error(res, 'Validation error', 400, formattedErrors);
    }

    req.validated = parsed.data;
    next();
  } catch (error) {
    next(error);
  }
};
