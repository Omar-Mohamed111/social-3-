import multer, { diskStorage } from "multer";

export function multerUpload() {
  return multer({ storage: diskStorage({}) }); // diskStorage=file.path   // memoryStorage=file.buffer
}

export function multerUploadSingle(fieldName: string) {
  return multerUpload().single(fieldName);
}

export function multerUploadArray(fieldName: string,maxCount:number) {
  return multerUpload().array(fieldName, maxCount);
}
