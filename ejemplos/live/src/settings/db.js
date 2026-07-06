const dotenv = require("dotenv");
const mongoose = require("mongoose");

dotenv.config();

const dbConnect = async () => {
  const DB_URL = process.env.MONGODB_URI;
  await mongoose
    .connect(DB_URL)
    .then(() => {
      console.log("****** CONNECTED DATABASE ********");
    })
    .catch((error) => {
      console.log({
        message: error.message,
        status: "********** ERROR AL CONECTAR DATABASE **********",
      });
    });
};

module.exports = { dbConnect };
