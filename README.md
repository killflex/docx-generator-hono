# 📄 PDF Generator API

A lightweight and fast API for generating PDF documents from DOCX templates, built with [Hono](https://hono.dev/), [easy-template-x](https://github.com/alonrbar/easy-template-x), and [soffice](https://github.com/beenotung/soffice).

## ✨ Features

- 🚀 **Fast & Lightweight** - Built on Hono, one of the fastest web frameworks
- 📝 **Template-Based** - Upload your own DOCX templates with placeholders
- 🔄 **Dynamic Data** - Fill templates with JSON data
- 📄 **PDF Output** - Automatically converts DOCX to PDF using LibreOffice
- ✅ **Type-Safe** - Written in TypeScript with strict type checking
- 📊 **Request Logging** - Built-in middleware for request tracking
- 🛡️ **Validation** - Comprehensive input validation for files and data

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: [Hono](https://hono.dev/)
- **Template Engine**: [easy-template-x](https://github.com/alonrbar/easy-template-x)
- **PDF Converter**: [soffice](https://github.com/beenotung/soffice) (LibreOffice CLI wrapper)
- **Language**: TypeScript
- **Server**: @hono/node-server

## 📦 Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd docx-generator-hono

# Install dependencies
npm install
```

### Prerequisites

This API requires **LibreOffice** to be installed on your system for PDF conversion:

- **Windows**: Download from [LibreOffice.org](https://www.libreoffice.org/download/download/)
- **macOS**: `brew install libreoffice`
- **Linux**: `sudo apt-get install libreoffice` (Debian/Ubuntu) or `sudo yum install libreoffice` (RHEL/CentOS)

## 🚀 Usage

### Development Mode

Run the server with hot-reload using ts-node:

```bash
npm run dev
```

### Production Mode

Build and run the compiled JavaScript:

```bash
# Build TypeScript to JavaScript
npm run build

# Start the server
npm start
```

### Clean Build Artifacts

```bash
npm run clean
```

## 📡 API Endpoint

### `POST /generate-doc`

Generate a PDF document from a DOCX template and data.

#### Request

- **Content-Type**: `multipart/form-data`
- **Fields**:
  - `templateFile` (File): DOCX template file with placeholders
  - `data` (String): JSON string containing the data to fill the template

#### Example Request

```bash
curl -X POST http://localhost:3000/generate-doc \
  -F "templateFile=@template.docx" \
  -F 'data={"name":"John Doe","email":"john@example.com"}'
```

#### Example with JavaScript (Fetch API)

```javascript
const formData = new FormData();
formData.append("templateFile", fileInput.files[0]);
formData.append(
  "data",
  JSON.stringify({
    name: "John Doe",
    email: "john@example.com",
  })
);

const response = await fetch("http://localhost:3000/generate-doc", {
  method: "POST",
  body: formData,
});

const blob = await response.blob();
// Download or process the generated PDF file
```

#### Response

- **Success (200)**: Returns the generated PDF file as a download
- **Error (400)**: Validation error
  ```json
  { "error": "File template wajib DOCX!" }
  ```
- **Error (500)**: Server error
  ```json
  { "error": "Gagal generate dokumen" }
  ```

## 📝 Template Format

Create your DOCX template with placeholders using the `{placeholder}` syntax:

**Example Template:**

```
Hello {name}
Your email is: {email}
```

**Example Data:**

```json
{
  "name": "John Doe",
  "email": "john@example.com"
}
```

**Generated Output:**

```
Hello John Doe,

Your email is: john@example.com
```

For more advanced templating features (loops, conditions, etc.), refer to the [easy-template-x documentation](https://github.com/alonrbar/easy-template-x#readme).

## 🔧 Configuration

The server runs on port `3000` by default. You can modify this in `src/index.ts`:

```typescript
serve({
  fetch: app.fetch,
  port: 3000, // Change this port
});
```

## 📋 Required Fields

The API validates that the following fields are present in the data:

- `name`
- `email`

You can modify the required fields in `src/index.ts`:

```typescript
const requiredFields = ["name", "email"]; // Add or remove fields
```

## 🧪 Testing

You can test the API using tools like:

- **Postman**: Import the endpoint and test with form-data
- **cURL**: Use the command-line example above
- **Thunder Client** (VS Code extension)
- **Insomnia**

## 🤝 Contributing

Contributions are welcome! Feel free to open issues or submit pull requests.

## 📚 Resources

- [Hono Documentation](https://hono.dev/)
- [easy-template-x Documentation](https://github.com/alonrbar/easy-template-x)
- [TypeScript Documentation](https://www.typescriptlang.org/)

---

Made with ❤️ using Hono and TypeScript
