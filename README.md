# PDF Generator API with Hono

A PDF document generator API built with Hono and pdf-lib. This API accepts PDF templates with form fields and fills them with provided data.

## 🚀 Features

- ✅ Fill PDF form fields dynamically
- ✅ Support for text fields, checkboxes, dropdowns, and radio buttons
- ✅ No external dependencies (no LibreOffice needed)
- ✅ Fast and lightweight
- ✅ TypeScript support

## 📦 Installation

```bash
npm install
```

## 🏃 Running the Server

### Development mode:
```bash
npm run dev
```

### Production mode:
```bash
npm run build
npm start
```

The server will run on `http://localhost:3000`

## 📝 Creating PDF Templates

You can create PDF templates with form fields using:

1. **Adobe Acrobat Pro** (paid)
2. **LibreOffice Writer** (free):
   - Create your document
   - Insert → Form → Text Box / Check Box / etc.
   - Give each field a unique name
   - Export as PDF
3. **Online tools**:
   - [PDFescape](https://www.pdfescape.com/)
   - [Sejda](https://www.sejda.com/pdf-forms)

### Quick Start Template

Run this command to create a sample template:

```bash
node create-template.ts
```

This will create `template.pdf` with the following fields:
- `name` (text field)
- `email` (text field)
- `phone` (text field)
- `address` (multiline text field)
- `age` (text field)
- `subscribe` (checkbox)

## 🔌 API Usage

### Endpoint: `POST /generate-doc`

**Content-Type:** `multipart/form-data`

**Parameters:**
- `templateFile` (file): PDF file with form fields
- `data` (JSON string): Data to fill into the form fields

### Example using cURL:

```bash
curl -X POST http://localhost:3000/generate-doc \
  -F "templateFile=@template.pdf" \
  -F 'data={"name":"John Doe","email":"john@example.com","phone":"123-456-7890","address":"123 Main St, City, Country","age":"30","subscribe":true}' \
  --output filled-document.pdf
```

### Example using JavaScript (fetch):

```javascript
const formData = new FormData();
formData.append('templateFile', pdfFile); // File object
formData.append('data', JSON.stringify({
  name: 'John Doe',
  email: 'john@example.com',
  phone: '123-456-7890',
  address: '123 Main St, City, Country',
  age: '30',
  subscribe: true
}));

const response = await fetch('http://localhost:3000/generate-doc', {
  method: 'POST',
  body: formData
});

const blob = await response.blob();
// Download or display the PDF
```

### Example using Postman:

1. Set method to `POST`
2. URL: `http://localhost:3000/generate-doc`
3. Go to **Body** tab → Select **form-data**
4. Add two fields:
   - Key: `templateFile`, Type: `File`, Value: Select your PDF template
   - Key: `data`, Type: `Text`, Value: `{"name":"John Doe","email":"john@example.com","phone":"123-456-7890","address":"123 Main St","age":"30","subscribe":true}`
5. Click **Send**
6. Click **Save Response** → **Save to a file** → Save as `.pdf`

## 📋 Field Types Supported

### Text Fields
```json
{
  "fieldName": "Text value"
}
```

### Checkboxes
```json
{
  "checkboxName": true  // or false, "true", "false", 1, 0
}
```

### Dropdowns
```json
{
  "dropdownName": "Option 1"
}
```

### Radio Buttons
```json
{
  "radioGroupName": "Option A"
}
```

## ⚙️ Configuration

The server runs on port `3000` by default. You can change this in `src/index.ts`:

```typescript
serve({
  fetch: app.fetch,
  port: 3000, // Change this
});
```

## 🔍 Validation

The API validates:
- ✅ File must be a PDF (MIME type: `application/pdf`)
- ✅ Data must be valid JSON
- ✅ Required fields: `name` and `email` (you can modify this in the code)

## 🛠️ Customization

### Changing Required Fields

Edit `src/index.ts`:

```typescript
const requiredFields = ["name", "email"]; // Add or remove fields
```

### Disable Form Flattening

If you want the output PDF to remain editable, comment out this line in `src/index.ts`:

```typescript
// form.flatten(); // Comment this line
```

## 📚 Tech Stack

- **[Hono](https://hono.dev/)** - Lightweight web framework
- **[pdf-lib](https://pdf-lib.js.org/)** - PDF manipulation library
- **TypeScript** - Type safety

## 🐛 Troubleshooting

### "Field 'xxx' not found in PDF template"

This warning appears when you send data for a field that doesn't exist in the template. The API will skip that field and continue processing. Make sure your field names in the JSON data match the field names in your PDF template exactly (case-sensitive).

### "File template wajib PDF!"

You're uploading a non-PDF file. Make sure you're uploading a PDF file with form fields.

### "Format JSON tidak valid!"

The `data` parameter is not valid JSON. Make sure you're sending properly formatted JSON.
