// src/config/config.service.ts

export default () => ({
  serverConfig: {
    port: Number(process.env.PORT) || 3000,
    baseUrl: process.env.BACKEND_API_URL,
  },
  databaseConfig: {
    atlasUri: process.env.MONGODB_URI,
    localUri: process.env.MONGODB_LOCAL_URI,
  },
  authConfig: {
    saltRounds: Number(process.env.SALT),
    encryptionKey: process.env.ENCRYPTION_KEY,
    jwt: {
      user: {
        accessSecret: process.env.JWT_USER_ACCESS_SECRET,
        refreshSecret: process.env.JWT_USER_REFRESH_SECRET,
      },
      admin: {
        accessSecret: process.env.JWT_ADMIN_ACCESS_SECRET,
        refreshSecret: process.env.JWT_ADMIN_REFRESH_SECRET,
      },
    },
  },
  googleConfig: {
    clientId: process.env.GOOGLE_CLIENT_ID,
  },
  emailConfig: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  redisConfig: {
    url: process.env.REDIS_URL,
  },
  awsConfig: {
    region: process.env.AWS_REGION,
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    bucketName: process.env.AWS_S3_BUCKET_NAME,
  },
  appConfig: {
    name: process.env.APPLICATION_NAME,
  },
  stripeConfig: {
    secretKey: process.env.STRIPE_SECRET_KEY,
  },
});
