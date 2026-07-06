const { app } = require("./src/app");
const { dbConnect } = require("./src/settings/db");

const port = process.env.PORT || 8001;

app.listen(port, () => {
  console.log(`Server running port: ${port}`);
  dbConnect();
});
