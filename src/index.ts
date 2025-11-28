import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { TemplateHandler } from "easy-template-x";

const app = new Hono();

// Middleware Logging
app.use("*", async (c, next) => {
  const start = Date.now();
  await next();
  const duration = Date.now() - start;

  console.log(
    `[${new Date().toISOString()}] ${c.req.method} ${c.req.url} - ${duration}ms`
  );
});

// API Generate DOCX
app.post("/generate-doc", async (c) => {
  try {
    const formData = await c.req.formData();

    // Validasi file
    const file = formData.get("templateFile") as File;
    if (
      !file ||
      file.type !==
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      return c.json({ error: "File template wajib DOCX!" }, 400);
    }

    // Ambil dan validasi data
    const rawData = formData.get("data");
    if (!rawData) {
      return c.json({ error: "Field data wajib dikirim!" }, 400);
    }

    let parsedData: Record<string, any>;
    try {
      parsedData = JSON.parse(rawData.toString());
    } catch {
      return c.json({ error: "Format JSON tidak valid!" }, 400);
    }

    // Validasi isi data
    const requiredFields = ["name", "email"];
    for (const field of requiredFields) {
      if (!parsedData[field]) {
        return c.json({ error: `Field '${field}' wajib diisi!` }, 400);
      }
    }

    // Baca file template
    const buffer = Buffer.from(await file.arrayBuffer());

    // Generate DOCX
    const handler = new TemplateHandler();
    const output = await handler.process(buffer, parsedData);

    console.log(" Dokumen berhasil digenerate:", parsedData.name);

    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(output);
        controller.close();
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": "attachment; filename=output.docx",
      },
    });
  } catch (error) {
    console.error("Error:", error);
    return c.json({ error: "Gagal generate dokumen" }, 500);
  }
});

serve({
  fetch: app.fetch,
  port: 3000,
});

console.log("✅ Server berjalan di http://localhost:3000");
