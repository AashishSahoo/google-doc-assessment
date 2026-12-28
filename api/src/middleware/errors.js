export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
    this.expose = true;
  }
}

export const notFound = () => {
  throw new HttpError(404, 'Not found');
};

export function errorHandler(error, req, res, next) {
  const send = (status, message) => res.status(status).json({ error: message });
  if (error instanceof HttpError) return send(error.status, error.message);
  if (error.code === 'LIMIT_FILE_SIZE') return send(413, 'File is larger than 2 MB');
  if (error.name === 'MulterError') return send(400, 'Upload one file at a time');
  if (error.status < 500) return send(error.status, 'Invalid request');
  console.error(error);
  send(500, 'Something went wrong');
}
