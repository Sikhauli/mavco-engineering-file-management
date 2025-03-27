const dotenv = require("dotenv");
const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const multer = require("multer");
const mongoose = require("mongoose");

// import routes
const userRoute = require("./routes/user");
const authRoute = require("./routes/auth");
const folderRoute = require("./routes/folder");
const uploadRoute = require("./routes/upload")
const learnersRoute = require("./routes/learner")

dotenv.config();
const app = express();
const port = process.env.PORT || 5000;

const clientWebsite = process.env.CLIENT_WEBSITE || "http://localhost:5173";
const adminWebsite = process.env.ADMIN_WEBSITE || "http://localhost:5173";
const testWebsite =  process.env.TESTING_WEBSITE

//connect to DB
//listen after db connection has been est
mongoose
  .connect(process.env.DB_CONNECT)
  .then((results) => {
    app.listen(port, () => {
      console.log(`Server is listening on port ${port}`);
    });
  })
  .catch((error) => console.log(error));

// middlewares
app.use(express.json());
app.use(cookieParser());
app.use("/api/uploads", express.static("./src/uploads")); //for accessing images
app.use(
  cors({
    origin: ['https://mavco-preview.netlify.app', 'https://mavco-preview.onrender.com', 'http://localhost:5173'],
    credentials: true,
  })
);

// route middlewares
app.use("/api/auth", authRoute);
app.use("/api/users", userRoute);
app.use("/api/folder", folderRoute);
app.use("/api/upload", uploadRoute);
app.use("/api/learner", learnersRoute);

//this middleware should be after all other middlewares ALWAYS!!!
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    console.log(error?.message);
    switch (error.code) {
      case "LIMIT_FILE_SIZE":
        return res.status(400).send("File size is too large.");
      case "LIMIT_FILE_COUNT":
        return res.status(400).send("File limit reached.");
      case "LIMIT_UNEXPECTED_FILE":
        return res.status(400).send("Invalid file format.");
      default: {
        return res.status(400).send("internal error occured!");
      }
    }
  }

  console.error("general error caughting: ", error);
  return res.status(400).send(error.message);
});

app.get("/", (req, res) => {
  res.send("<h3>Oops!!! You took a wrong turn...</h3>");
});
