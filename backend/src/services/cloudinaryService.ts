import { UploadApiResponse } from "cloudinary";
import { cloudinary } from "../config/cloudinary.js";

export async function uploadBuffer(buffer: Buffer, folder = "voicelens"): Promise<UploadApiResponse> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder, resource_type: "auto" }, (error, result) => {
      if (error || !result) reject(error);
      else resolve(result);
    });
    stream.end(buffer);
  });
}
