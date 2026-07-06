const router = require("express").Router();
const fs = require("node:fs");

fs.readdirSync(__dirname).filter((file) => {
  const fileFormated = file.split(".").shift();

  const skip = ["index"].includes(fileFormated);

  if (!skip) {
    router.use(`/${fileFormated}`, require(`./${fileFormated}`));
  }
});

module.exports = router;
