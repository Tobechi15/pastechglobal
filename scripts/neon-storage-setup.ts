import { HeadBucketCommand, PutBucketCorsCommand, S3Client } from "@aws-sdk/client-s3";

// Loads .env when the script runs outside Next.js. Falls back to process env
// (CI, Vercel) when there is no local file.
try {
  process.loadEnvFile(".env");
} catch {
  // no local .env present
}

const endpoint = (process.env.AWS_ENDPOINT_URL_S3 ?? "").replace(/\/+$/, "");
const bucket = process.env.NEON_STORAGE_BUCKET ?? "";

const missing = [
  ["AWS_ENDPOINT_URL_S3", endpoint],
  ["AWS_REGION", process.env.AWS_REGION],
  ["AWS_ACCESS_KEY_ID", process.env.AWS_ACCESS_KEY_ID],
  ["AWS_SECRET_ACCESS_KEY", process.env.AWS_SECRET_ACCESS_KEY],
  ["NEON_STORAGE_BUCKET", bucket],
].filter(([, value]) => !value);

if (missing.length) {
  console.error(`Missing environment variables: ${missing.map(([name]) => name).join(", ")}`);
  process.exit(1);
}

const client = new S3Client({
  region: process.env.AWS_REGION,
  endpoint,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
  forcePathStyle: true,
});

const origins = Array.from(
  new Set(
    [process.env.NEXT_PUBLIC_APP_URL, "http://localhost:3000"]
      .filter((value): value is string => Boolean(value))
      .map((value) => value.replace(/\/+$/, "")),
  ),
);

async function main() {
  try {
    await client.send(new HeadBucketCommand({ Bucket: bucket }));
  } catch {
    console.error(
      `Bucket "${bucket}" is not reachable. Create it first as public_read, for example:\n` +
        `  neon buckets create ${bucket} --access-level public_read`,
    );
    process.exit(1);
  }

  await client.send(
    new PutBucketCorsCommand({
      Bucket: bucket,
      CORSConfiguration: {
        CORSRules: [
          {
            AllowedMethods: ["GET", "PUT", "HEAD"],
            AllowedOrigins: origins,
            AllowedHeaders: ["*"],
            ExposeHeaders: ["ETag"],
            MaxAgeSeconds: 3600,
          },
        ],
      },
    }),
  );

  console.log(`CORS configured on "${bucket}" for: ${origins.join(", ")}`);
  console.log("Browser uploads and public image URLs are ready to use.");
}

main().catch((error) => {
  console.error("Storage setup failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
