import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { PDFDocument } from "pdf-lib";
import { cors } from "hono/cors";

const app = new Hono();

// CORS Middleware
app.use("*", cors());

// Middleware Logging
app.use("*", async (c, next) => {
  const start = Date.now();
  await next();
  const duration = Date.now() - start;

  console.log(
    `[${new Date().toISOString()}] ${c.req.method} ${c.req.url} - ${duration}ms`
  );
});

// API Generate PDF
app.post("/generate-doc", async (c) => {
  try {
    const formData = await c.req.formData();

    // Validasi file
    const file = formData.get("templateFile") as File;
    if (!file || file.type !== "application/pdf") {
      return c.json({ error: "File template wajib PDF!" }, 400);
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

    // Baca file template PDF
    const arrayBuffer = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(arrayBuffer);

    // Get form dari PDF
    const form = pdfDoc.getForm();
    const fields = form.getFields();

    console.log(`📋 Found ${fields.length} form fields in template`);

    // Fill form fields dengan data yang dikirim
    for (const [key, value] of Object.entries(parsedData)) {
      try {
        const field = form.getField(key);
        const fieldType = field.constructor.name;

        if (fieldType === "PDFTextField") {
          form.getTextField(key).setText(String(value));
          console.log(`✓ Filled text field: ${key} = ${value}`);
        } else if (fieldType === "PDFCheckBox") {
          if (value === true || value === "true" || value === 1) {
            form.getCheckBox(key).check();
            console.log(`✓ Checked checkbox: ${key}`);
          } else {
            form.getCheckBox(key).uncheck();
            console.log(`✓ Unchecked checkbox: ${key}`);
          }
        } else if (fieldType === "PDFDropdown") {
          form.getDropdown(key).select(String(value));
          console.log(`✓ Selected dropdown: ${key} = ${value}`);
        } else if (fieldType === "PDFRadioGroup") {
          form.getRadioGroup(key).select(String(value));
          console.log(`✓ Selected radio: ${key} = ${value}`);
        }
      } catch (error) {
        console.warn(`⚠ Field '${key}' not found in PDF template, skipping...`);
      }
    }

    // Flatten form (membuat field tidak bisa diedit lagi)
    form.flatten();

    // Generate PDF
    const output = await pdfDoc.save();

    console.log("✅ Dokumen PDF berhasil digenerate:", parsedData.name);

    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(output);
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
    console.error("❌ Error:", error);
    return c.json({ error: "Gagal generate dokumen PDF" }, 500);
  }
});

serve({
  fetch: app.fetch,
  port: 3000,
});

console.log("✅ Server berjalan di http://localhost:3000");
