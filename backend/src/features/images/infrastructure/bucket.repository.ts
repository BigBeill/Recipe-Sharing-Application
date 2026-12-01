import { S3Client } from "bun";
import { env } from "../../../global/config/env.config";
import { randomUUID } from "node:crypto";

const bucketClient = new S3Client({
   accessKeyId: env.BUCKET_ACCESS_KEY_ID,
   secretAccessKey: env.BUCKET_SECRET_ACCESS_KEY,
   bucket: env.BUCKET_NAME,
   endpoint: env.BUCKET_URL,
});

const MAX_BYTES = 5 * 1024 * 1024;

function matches(bytes: Uint8Array, offset: number, signature: number[]) {
   return signature.every((byte, i) => bytes[offset + i] === byte);
}

function detectImageType(bytes: Uint8Array) {
   if (matches(bytes, 0, [0xff, 0xd8, 0xff])) { return "image/jpeg"; }
   if (matches(bytes, 0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) { return "image/png"; }
   if (matches(bytes, 0, [0x52, 0x49, 0x46, 0x46]) && matches(bytes, 8, [0x57, 0x45, 0x42, 0x50])) { return "image/webp"; }
   return null;
}


export class BucketRepository {

   async create({ location, file }: { location: ('recipes' | 'users'), file: File }): Promise<string> {
      if (file.size > MAX_BYTES) { throw new Error("Image too large"); }

      const header = new Uint8Array(await file.arrayBuffer()).subarray(0, 12);
      const type = detectImageType(header);
      if (!type) { throw new Error("Unsupported image type"); }

      const key = `${location}/${randomUUID()}`;
      await bucketClient.file(key).write(file, { type: "image/webp" });
      return key;
   }

   async delete(key: string): Promise<void> {
      await bucketClient.file(key).delete();
   }

   async sign(key: string): Promise<string> {
      return bucketClient.presign(key);
   }
}
