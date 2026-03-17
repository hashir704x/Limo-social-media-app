"use server";
import ImageKit from "@imagekit/nodejs";
import type { FileUploadParams } from "@imagekit/nodejs/resources";
const imageKitClient = new ImageKit({
  privateKey: process.env.IMAGE_KIT_PRIVATE_KEY,
});

export async function uploadFile(formData: FormData, imageFor: "profile" | "cover") {
  const file = formData.get("image") as File;
  if (!file || file.size === 0) {
    throw new Error("No file uploaded");
  }

  const params: FileUploadParams = {
    file: file,
    fileName: file.name,
    folder: "/limo/images",
    useUniqueFileName: true,
  };
  const endpoint = process.env.IMAGE_KIT_ENDPOINT;
  if (!endpoint) {
    throw new Error("Image kit endpoint is not set");
  }
  const response = await imageKitClient.files.upload(params);
  const width = imageFor === "profile" ? "512" : "1280"
  const url =  imageKitClient.helper.buildSrc({
    urlEndpoint: endpoint,
    src: `/limo/images/${response.name}`,
    transformation: [{ width: width, format: "webp" }],
  });
  return url;
}
