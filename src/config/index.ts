import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.join(process.cwd(), ".env") });

export default {
  port: process.env.PORT || 3000,
  app_url: process.env.APP_URL,
  mongodb_uri: process.env.MONGODB_URI,
  mongodb_db_name: process.env.MONGODB_DB_NAME || "edulens",
  openrouter_api_key: process.env.OPENROUTER_API_KEY,
};
