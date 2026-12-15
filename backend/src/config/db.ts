import mongoose from "mongoose";
import dns from "node:dns";
import env from "./env";

mongoose.set("strictQuery", true);

export async function connectDB(): Promise<void> {
  // Limit how long MongoDB waits to select a server before ending the attempt.
  const options = { serverSelectionTimeoutMS: 10_000 };

  let conn;
  try {
    conn = await mongoose.connect(env.mongoUri, options);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);

    // Retry with public DNS when the current network rejects MongoDB Atlas SRV lookups.
    if (
      env.mongoUri.startsWith("mongodb+srv://") &&
      message.includes("querySrv ECONNREFUSED")
    ) {
      console.warn("MongoDB SRV DNS lookup failed; retrying with public DNS.");
      dns.setServers(["1.1.1.1", "8.8.8.8"]);
      conn = await mongoose.connect(env.mongoUri, options);
    } else {
      throw err;
    }
  }

  console.log(
    `MongoDB connected: ${conn.connection.host}/${conn.connection.name}`
  );

  mongoose.connection.on("error", (err: Error) => {
    console.error("MongoDB error:", err.message);
  });

  mongoose.connection.on("disconnected", () => {
    console.warn("MongoDB disconnected");
  });
}
