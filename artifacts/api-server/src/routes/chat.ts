import { Router, type IRouter } from "express";
import OpenAI from "openai";
import multer from "multer";
import fs from "fs";
import path from "path";
import { logger } from "../lib/logger";

const router: IRouter = Router();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const workspaceRoot = process.cwd().endsWith(path.join("artifacts", "api-server"))
  ? path.resolve(process.cwd(), "../..")
  : process.cwd();

const configPath = path.resolve(workspaceRoot, "artifacts/api-server/config.json");

let config: { assistant_name: string; assistant_instructions: string; model: string; vector_store_id: string };

function getConfig() {
  if (!config) {
    const raw = fs.readFileSync(configPath, "utf-8");
    config = JSON.parse(raw);
  }
  return config;
}

const vanGoghJokes = [
  "Why did Van Gogh become a painter? Because he just couldn't keep his ear out of it!",
  "I asked Van Gogh if he wanted to hear a joke. He said, 'I'm all ears!'",
  "Van Gogh walks into a bar. The bartender asks, 'The usual?' Van Gogh says, 'No, I'll have a Starry Night cap.'",
  "Why was Van Gogh always calm? Because he had already heard enough — he only had one ear left!",
  "Van Gogh tried to play poker but folded — he couldn't handle the thought of losing another ear.",
  "What's Van Gogh's favorite song? 'Can't Hear You Knockin'!",
  "How does Van Gogh answer the phone? 'Yellow!'",
];

let globalMessageCount = 0;

const GUEST_MESSAGE_LIMIT = 5;
const GUEST_COOKIE = "guest_msg_count";

const upload = multer({ storage: multer.memoryStorage() });

router.get("/config", async (req, res): Promise<void> => {
  try {
    const cfg = getConfig();
    res.json({
      assistantName: cfg.assistant_name,
      model: cfg.model,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to load config");
    res.status(500).json({ error: "Failed to load config" });
  }
});

router.post("/chat", async (req, res): Promise<void> => {
  const { message, previousResponseId, fileId, imageBase64 } = req.body as {
    message: string;
    previousResponseId?: string | null;
    fileId?: string | null;
    imageBase64?: string | null;
  };

  if (!message || typeof message !== "string") {
    res.status(400).json({ error: "message is required" });
    return;
  }

  const isAuthenticated = req.isAuthenticated();

  if (!isAuthenticated) {
    const rawCount = parseInt(req.cookies?.[GUEST_COOKIE] ?? "0", 10);
    const guestCount = isNaN(rawCount) ? 0 : rawCount;
    if (guestCount >= GUEST_MESSAGE_LIMIT) {
      res.status(429).json({ error: "Guest message limit reached. Sign in to keep learning!", guestMessagesUsed: guestCount, guestMessageLimit: GUEST_MESSAGE_LIMIT });
      return;
    }
    const newCount = guestCount + 1;
    res.cookie(GUEST_COOKIE, String(newCount), {
      httpOnly: false,
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
  }

  try {
    const cfg = getConfig();

    globalMessageCount++;

    const shouldIncludeJoke = globalMessageCount > 1 && globalMessageCount % 4 === 0;
    const joke = shouldIncludeJoke
      ? vanGoghJokes[Math.floor(Math.random() * vanGoghJokes.length)]
      : null;

    type ContentPart =
      | { type: "input_text"; text: string }
      | { type: "input_image"; image_url: string };

    type MessageInput = {
      role: "user";
      content: string | ContentPart[];
      attachments?: Array<{ file_id: string; tools: Array<{ type: string }> }>;
    };

    let content: string | ContentPart[];
    if (imageBase64) {
      content = [
        { type: "input_image", image_url: imageBase64 },
        { type: "input_text", text: message },
      ];
    } else {
      content = message;
    }

    const inputMessage: MessageInput = {
      role: "user",
      content,
    };

    if (fileId) {
      inputMessage.attachments = [
        {
          file_id: fileId,
          tools: [{ type: "file_search" }],
        },
      ];
    }

    const createParams: Record<string, unknown> = {
      model: cfg.model,
      instructions: cfg.assistant_instructions,
      input: [inputMessage],
      ...(imageBase64 ? {} : {
        tools: [
          {
            type: "file_search",
            vector_store_ids: [cfg.vector_store_id],
          },
        ],
      }),
    };

    if (previousResponseId) {
      createParams.previous_response_id = previousResponseId;
    }

    const response = await (openai.responses as unknown as {
      create: (params: Record<string, unknown>) => Promise<{
        id: string;
        output_text: string;
        output: Array<{
          content?: Array<{
            text?: string;
            annotations?: Array<{
              type: string;
              filename?: string;
              index?: number;
            }>;
          }>;
        }>;
      }>;
    }).create(createParams);

    const citations: Array<{ filename: string; index: number }> = [];

    for (const outputItem of response.output ?? []) {
      for (const contentItem of outputItem.content ?? []) {
        for (const ann of contentItem.annotations ?? []) {
          if (ann.type === "file_citation" && ann.filename) {
            const isDuplicate = citations.some((c) => c.filename === ann.filename);
            if (!isDuplicate) {
              citations.push({
                filename: ann.filename,
                index: ann.index ?? citations.length,
              });
            }
          }
        }
      }
    }

    const rawCount = parseInt(req.cookies?.[GUEST_COOKIE] ?? "0", 10);
    const guestMessagesUsed = isAuthenticated ? null : (isNaN(rawCount) ? 1 : rawCount);

    res.json({
      text: response.output_text,
      responseId: response.id,
      citations,
      joke,
      guestMessagesUsed: isAuthenticated ? null : guestMessagesUsed,
      guestMessageLimit: isAuthenticated ? null : GUEST_MESSAGE_LIMIT,
    });
  } catch (err) {
    req.log.error({ err }, "Chat request failed");
    const message = err instanceof Error ? err.message : "Unknown error";
    res.status(500).json({ error: message });
  }
});

router.post("/upload", upload.single("file"), async (req, res): Promise<void> => {
  if (!req.file) {
    res.status(400).json({ error: "No file uploaded" });
    return;
  }

  try {
    const file = req.file;

    const blob = new Blob([new Uint8Array(file.buffer)], { type: file.mimetype });
    const uploadedFile = await openai.files.create({
      file: new File([blob], file.originalname, { type: file.mimetype }),
      purpose: "assistants",
    });

    res.json({
      fileId: uploadedFile.id,
      filename: file.originalname,
    });
  } catch (err) {
    req.log.error({ err }, "File upload failed");
    const msg = err instanceof Error ? err.message : "Unknown error";
    res.status(500).json({ error: msg });
  }
});

export default router;
