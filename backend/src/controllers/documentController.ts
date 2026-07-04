import type { Request, Response } from "express";
import { Document } from "../models/Document.js";
import { Usage } from "../models/Usage.js";
import { createDemoDocument, deleteDemoDocument, listDemoDocuments, updateDemoDocument } from "../services/demoDocumentService.js";
import { isDatabaseConnected } from "../services/demoAuthService.js";
import { HttpError } from "../utils/httpError.js";
import { uploadBuffer } from "../services/cloudinaryService.js";
import { canUseFreeConversion } from "../services/ocrService.js";

export async function listDocuments(req: Request, res: Response) {
  if (!req.user) {
    throw new HttpError(401, "User not authenticated");
  }

  if (!isDatabaseConnected()) {
    res.json({ documents: listDemoDocuments(String(req.user._id)) });
    return;
  }

  const documents = await Document.find({
    owner: req.user._id
  }).sort({ updatedAt: -1 });

  res.json({
    documents: documents.map((document) => {
      if (typeof (document as any).toClient === "function") {
        return (document as any).toClient();
      }

      return document;
    })
  });
}

export async function createDocument(req: Request, res: Response) {
  if (!req.user) {
    throw new HttpError(401, "User not authenticated");
  }

  if (!canUseFreeConversion(req.user.plan, req.user.conversionsToday)) {
    throw new HttpError(
      402,
      "Free plan daily conversion limit reached"
    );
  }

  if (!isDatabaseConnected()) {
    const document = createDemoDocument({
      owner: String(req.user._id),
      title: req.body.title,
      type: req.body.type,
      language: req.body.language,
      text: req.body.text,
      confidence: req.body.confidence,
      fileUrl: req.body.fileUrl,
      favorite: Boolean(req.body.favorite),
      playbackPosition: req.body.playbackPosition ?? 0
    });

    await req.user.updateOne({
      $inc: {
        conversionsToday: 1
      },
      lastConversionAt: new Date()
    });

    res.status(201).json({ document });
    return;
  }

  const document = await Document.create({
    owner: req.user._id,
    title: req.body.title,
    type: req.body.type,
    language: req.body.language,
    text: req.body.text,
    confidence: req.body.confidence,
    fileUrl: req.body.fileUrl,
    favorite: Boolean(req.body.favorite),
    playbackPosition: req.body.playbackPosition ?? 0
  });

  await Usage.create({
    user: req.user._id,
    kind: "ocr",
    metadata: {
      document: document._id
    }
  });

  await req.user.updateOne({
    $inc: {
      conversionsToday: 1
    },
    lastConversionAt: new Date()
  });

  res.status(201).json({
    document:
      typeof (document as any).toClient === "function"
        ? (document as any).toClient()
        : document
  });
}

export async function updateDocument(req: Request, res: Response) {
  if (!req.user) {
    throw new HttpError(401, "User not authenticated");
  }
  const id = String(req.params.id);

  if (!isDatabaseConnected()) {
    const document = updateDemoDocument(String(req.user._id), id, req.body);
    if (!document) {
      throw new HttpError(404, "Document not found");
    }
    res.json({ document });
    return;
  }

  const document = await Document.findOneAndUpdate(
    {
      _id: req.params.id,
      owner: req.user._id
    },
    {
      $set: req.body
    },
    {
      new: true
    }
  );

  if (!document) {
    throw new HttpError(404, "Document not found");
  }

  res.json({
    document:
      typeof (document as any).toClient === "function"
        ? (document as any).toClient()
        : document
  });
}

export async function deleteDocument(req: Request, res: Response) {
  if (!req.user) {
    throw new HttpError(401, "User not authenticated");
  }
  const id = String(req.params.id);

  if (!isDatabaseConnected()) {
    const deleted = deleteDemoDocument(String(req.user._id), id);
    if (!deleted) {
      throw new HttpError(404, "Document not found");
    }
    res.status(204).send();
    return;
  }

  const deleted = await Document.findOneAndDelete({
    _id: req.params.id,
    owner: req.user._id
  });

  if (!deleted) {
    throw new HttpError(404, "Document not found");
  }

  res.status(204).send();
}

export async function uploadDocumentFile(req: Request, res: Response) {
  const file = req.file;

  if (!file) {
    throw new HttpError(422, "File is required");
  }

  const uploaded = await uploadBuffer(file.buffer);

  res.status(201).json({
    url: uploaded.secure_url,
    publicId: uploaded.public_id
  });
}
