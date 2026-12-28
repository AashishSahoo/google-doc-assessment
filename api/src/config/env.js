const required = ['MONGODB_URI', 'JWT_SECRET'];

export function loadEnv(source = process.env) {
  const missing = required.filter((name) => !source[name]);
  if (missing.length) throw new Error(`Missing ${missing.join(', ')}. See api/.env.example`);
  return {
    mongoUri: source.MONGODB_URI,
    jwtSecret: source.JWT_SECRET,
    port: Number(source.PORT || 4000),
    r2: {
      accountId: source.R2_ACCOUNT_ID,
      accessKeyId: source.R2_ACCESS_KEY_ID,
      secretAccessKey: source.R2_SECRET_ACCESS_KEY,
      bucket: source.R2_BUCKET,
    },
  };
}
