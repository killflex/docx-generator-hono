import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { TemplateHandler } from "easy-template-x";
import { convertToPDF } from "soffice";
import { writeFile, unlink, readFile, mkdir } from "fs/promises";
import { join } from "path";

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

// API Generate PDF (converted from DOCX)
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

    // Save DOCX to temporary file
    const tempDir = join(process.cwd(), "temp");
    const timestamp = Date.now();
    const tempDocxPath = join(tempDir, `temp_${timestamp}.docx`);
    
    // Create temp directory if it doesn't exist
    try {
      await writeFile(tempDocxPath, output);
    } catch (err: any) {
      if (err.code === "ENOENT") {
        await mkdir(tempDir, { recursive: true });
        await writeFile(tempDocxPath, output);
      } else {
        throw err;
      }
    }

    // Convert DOCX to PDF
    const pdfPath = await convertToPDF(tempDocxPath);
    
    // Read the PDF file
    const pdfBuffer = await readFile(pdfPath);

    // Clean up temporary files
    await unlink(tempDocxPath).catch(() => {});
    await unlink(pdfPath).catch(() => {});

    console.log("✅ Dokumen berhasil digenerate dan dikonversi ke PDF:", parsedData.name);

    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(pdfBuffer);
        controller.close();
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": "attachment; filename=output.pdf",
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
