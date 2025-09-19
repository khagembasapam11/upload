const express = require('express');
const multer = require('multer');
const AWS = require('aws-sdk');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// Configure S3
const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION
});

// Multer config
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// Serve static files
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));

// Upload form
app.get('/', (req, res) => {
  res.send(`
    <h2>Upload an Image</h2>
    <form action="/upload" method="post" enctype="multipart/form-data">
      <input type="file" name="image" required />
      <button type="submit">Upload</button>
    </form>
  `);
});

// Handle upload
app.post('/upload', upload.single('image'), (req, res) => {
  const file = req.file;
  const params = {
    Bucket: process.env.AWS_BUCKET_NAME,
    Key: `${Date.now()}-${file.originalname}`,
    Body: file.buffer,
    ContentType: file.mimetype,
    ACL: 'public-read',
  };

  s3.upload(params, (err, data) => {
    if (err) {
      console.error('Upload Error:', err);
      return res.status(500).send("Upload failed");
    }

    res.send(`
      <h2>Upload Successful</h2>
      <img src="${data.Location}" width="300"/>
      <p><a href="/">Upload another</a></p>
    `);
  });
});

app.listen(port, () => {
  console.log(`App running on http://localhost:${port}`);
});
