import type { Request, Response } from "express";
import { env } from "../config/env.js";
import { HttpError } from "../utils/httpError.js";
import { prepareNarrationText, queueSpeechExport } from "../services/speechExportService.js";

export async function exportAudio(req: Request, res: Response) {
  const job = await queueSpeechExport({
    documentId: String(req.params.documentId),
    format: req.body.format ?? "mp3",
    voice: req.body.voice
  });
  res.status(202).json({ job });
}

export async function narrateAudio(req: Request, res: Response) {
  if (!env.elevenLabs.apiKey) {
    throw new HttpError(501, "Human voice narration needs ELEVENLABS_API_KEY in backend/.env.");
  }

  const text = prepareNarrationText(req.body.text ?? "");
  if (!text) throw new HttpError(422, "Text is required for narration");

  const voiceId = req.body.voiceId || env.elevenLabs.voiceId;
  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "xi-api-key": env.elevenLabs.apiKey
      },
      body: JSON.stringify({
        text,
        model_id: req.body.modelId || env.elevenLabs.modelId,
        language_code: req.body.languageCode,
        voice_settings: {
          stability: 0.38,
          similarity_boost: 0.82,
          style: 0.62,
          use_speaker_boost: true
        }
      })
    }
  );

  if (!response.ok) {
    const message = await response.text();
    throw new HttpError(response.status, message || "Human voice narration failed");
  }

  const audio = Buffer.from(await response.arrayBuffer());
  res.setHeader("Content-Type", "audio/mpeg");
  res.setHeader("Cache-Control", "no-store");
  res.send(audio);
}
