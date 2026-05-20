export const errorHandler = (
  error,
  req,
  res,
  next
) => {
  console.log(error);

  return res.status(error.statusCode || 500).json({
    success: false,
    error: error.message || error,
  });
};
