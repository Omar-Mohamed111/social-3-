import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { ICloudeProvider } from "./cloud.interface";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

interface S3Config {
  region: string;
  accessKey: string;
  secretAccessKey: string;
  bucketName: string;
}
// practice in incapulation
export class S3CloudProvider implements ICloudeProvider {
  private client: S3Client;
  private readonly bucketName: string;

  constructor(config: S3Config) {
    this.client = new S3Client({
      region: config.region,
      credentials: {
        accessKeyId: config.accessKey,
        secretAccessKey: config.secretAccessKey,
      },
    });

    this.bucketName = config.bucketName;
  }
  // // old way
  async uploadFile(file: Express.Multer.File, path: string): Promise<string> {
    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Body: file.buffer,
      ContentType: file.mimetype,
      Key: `${path}/${new Date().toISOString()}-${file.originalname}`,
    });
    await this.client.send(command);
    return command.input.Key as string;
  }

  async deleteFile(key: string): Promise<void> {
    const command = new DeleteObjectCommand({
      Bucket: this.bucketName,
      Key: key,
    });
    await this.client.send(command);
  }

  async getFile(key: string): Promise<Buffer> {
    // const command = new GetObjectCommand({
    //   Bucket: this.bucketName,
    //   Key: key,
    // });
    // await this.client.send(command);
    // return command.input.Key as string
    return Promise.resolve(new Buffer("oo"));
  }

  // // new way
  async generatePresignedUrl(file: Express.Multer.File, path: string) {
    // // prepare presigned URL
    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: `${path}/${new Date().toISOString()}-${file.originalname}`,
      ContentType: file.mimetype,
    });
    // // create presigned URL
    return await getSignedUrl(this.client, command, { expiresIn: 60 });
  }
}
