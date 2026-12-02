// // contract for cloud
// // Dependancy inversion
// // file information >>  {oringinalname, mimetype, size ,buffer, }

export interface ICloudeProvider {
  // return key/id/url
  uploadFile(file: Express.Multer.File, path: string): Promise<string>;
  deleteFile(key: string): Promise<void>;
  getFile(key: string): Promise<Buffer>;
  generatePresignedUrl(file: Partial<Express.Multer.File>, path: string): Promise<string>;
}

