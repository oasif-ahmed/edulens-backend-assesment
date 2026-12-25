import app from "./app.js";
import config from "./config/index.js";
import { connectDB, disconnectDB } from "./config/db.js";

const port = config.port;

async function main() {
  try {
    await connectDB();
    app.listen(port, () => {
      console.log(`Server is running on ${port}`);
    });
  } catch (error) {
    console.error("Error starting the server", error);
    await disconnectDB();
    process.exit(1);
  }
}

main();
