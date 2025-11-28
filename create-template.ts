const { PDFDocument, rgb, StandardFonts } = require("pdf-lib");
const fs = require("fs");

async function createTemplate() {
  // Create a new PDF document
  const pdfDoc = await PDFDocument.create();

  // Add a page
  const page = pdfDoc.addPage([600, 800]);
  const { width, height } = page.getSize();

  // Embed fonts
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  // Title
  page.drawText("Sample Form Template", {
    x: 50,
    y: height - 50,
    size: 24,
    font: boldFont,
    color: rgb(0, 0, 0),
  });

  // Get the form
  const form = pdfDoc.getForm();

  // Add form fields
  let yPosition = height - 120;

  // Name field
  page.drawText("Name:", {
    x: 50,
    y: yPosition,
    size: 12,
    font: font,
    color: rgb(0, 0, 0),
  });

  const nameField = form.createTextField("name");
  nameField.addToPage(page, {
    x: 150,
    y: yPosition - 5,
    width: 350,
    height: 20,
    borderWidth: 1,
    borderColor: rgb(0, 0, 0),
  });

  // Email field
  yPosition -= 50;
  page.drawText("Email:", {
    x: 50,
    y: yPosition,
    size: 12,
    font: font,
    color: rgb(0, 0, 0),
  });

  const emailField = form.createTextField("email");
  emailField.addToPage(page, {
    x: 150,
    y: yPosition - 5,
    width: 350,
    height: 20,
    borderWidth: 1,
    borderColor: rgb(0, 0, 0),
  });

  // Phone field
  yPosition -= 50;
  page.drawText("Phone:", {
    x: 50,
    y: yPosition,
    size: 12,
    font: font,
    color: rgb(0, 0, 0),
  });

  const phoneField = form.createTextField("phone");
  phoneField.addToPage(page, {
    x: 150,
    y: yPosition - 5,
    width: 350,
    height: 20,
    borderWidth: 1,
    borderColor: rgb(0, 0, 0),
  });

  // Address field (multiline)
  yPosition -= 50;
  page.drawText("Address:", {
    x: 50,
    y: yPosition,
    size: 12,
    font: font,
    color: rgb(0, 0, 0),
  });

  const addressField = form.createTextField("address");
  addressField.addToPage(page, {
    x: 150,
    y: yPosition - 55,
    width: 350,
    height: 60,
    borderWidth: 1,
    borderColor: rgb(0, 0, 0),
  });
  addressField.enableMultiline();

  // Age field
  yPosition -= 120;
  page.drawText("Age:", {
    x: 50,
    y: yPosition,
    size: 12,
    font: font,
    color: rgb(0, 0, 0),
  });

  const ageField = form.createTextField("age");
  ageField.addToPage(page, {
    x: 150,
    y: yPosition - 5,
    width: 100,
    height: 20,
    borderWidth: 1,
    borderColor: rgb(0, 0, 0),
  });

  // Checkbox
  yPosition -= 50;
  page.drawText("Subscribe to newsletter:", {
    x: 50,
    y: yPosition,
    size: 12,
    font: font,
    color: rgb(0, 0, 0),
  });

  const subscribeCheckbox = form.createCheckBox("subscribe");
  subscribeCheckbox.addToPage(page, {
    x: 250,
    y: yPosition - 5,
    width: 15,
    height: 15,
    borderWidth: 1,
    borderColor: rgb(0, 0, 0),
  });

  // Save the PDF
  const pdfBytes = await pdfDoc.save();

  // Write to file
  fs.writeFileSync("template.pdf", pdfBytes);

  console.log("✅ Template PDF created successfully: template.pdf");
  console.log("\n📋 Form fields created:");
  console.log("  - name (text)");
  console.log("  - email (text)");
  console.log("  - phone (text)");
  console.log("  - address (multiline text)");
  console.log("  - age (text)");
  console.log("  - subscribe (checkbox)");
}

createTemplate().catch(console.error);
