import { Pool } from "postgres";
import { load } from "dotenv";

await load({ export: true }); // load .env into Deno.env
const pool = new Pool(
  {
    user: Deno.env.get("DB_USER")!,
    password: Deno.env.get("DB_PASSWORD")!,
    database: Deno.env.get("DB_NAME")!,
    hostname: Deno.env.get("DB_HOST")!,
    port: parseInt(Deno.env.get("DB_PORT")!),
  },
  3 // pool size
);

export async function query<T = unknown>(text: string, args: unknown[] = []) {
  const client = await pool.connect();
  try {
    const result = await client.queryObject<T>(text, args);
    return result.rows;
  } finally {
    client.release();
  }
}
