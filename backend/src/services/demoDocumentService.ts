interface DocumentRecord {
  id: string;
  title: string;
  type: "image" | "pdf" | "scan" | "clipboard";
  language: string;
  text: string;
  confidence: number;
  fileUrl?: string;
  favorite: boolean;
  playbackPosition: number;
  createdAt: string;
  updatedAt: string;
}

type DemoDocumentInput = Partial<DocumentRecord> & {
  owner: string;
  title: string;
  type: "image" | "pdf" | "scan" | "clipboard";
  text: string;
};

type DemoDocument = DemoDocumentInput & {
  id: string;
  language: string;
  confidence: number;
  favorite: boolean;
  playbackPosition: number;
  createdAt: string;
  updatedAt: string;
};

const documents = new Map<string, DemoDocument>();
let nextDocumentId = 1;

function toClient(document: DemoDocument): DocumentRecord {
  return {
    id: document.id,
    title: document.title,
    type: document.type,
    language: document.language,
    text: document.text,
    confidence: document.confidence,
    fileUrl: document.fileUrl,
    favorite: document.favorite,
    playbackPosition: document.playbackPosition,
    createdAt: document.createdAt,
    updatedAt: document.updatedAt
  };
}

export function listDemoDocuments(owner: string) {
  return Array.from(documents.values())
    .filter((document) => document.owner === owner)
    .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
    .map(toClient);
}

export function createDemoDocument(input: DemoDocumentInput) {
  const now = new Date().toISOString();
  const document: DemoDocument = {
    id: `demo-doc-${nextDocumentId++}`,
    owner: input.owner,
    title: input.title,
    type: input.type,
    language: input.language ?? "eng",
    text: input.text,
    confidence: input.confidence ?? 0,
    fileUrl: input.fileUrl,
    favorite: Boolean(input.favorite),
    playbackPosition: input.playbackPosition ?? 0,
    createdAt: now,
    updatedAt: now
  };
  documents.set(document.id, document);
  return toClient(document);
}

export function updateDemoDocument(owner: string, id: string, updates: Partial<DocumentRecord>) {
  const document = documents.get(id);
  if (!document || document.owner !== owner) return null;
  const updated = {
    ...document,
    ...updates,
    id: document.id,
    owner: document.owner,
    updatedAt: new Date().toISOString()
  };
  documents.set(id, updated);
  return toClient(updated);
}

export function deleteDemoDocument(owner: string, id: string) {
  const document = documents.get(id);
  if (!document || document.owner !== owner) return false;
  documents.delete(id);
  return true;
}
