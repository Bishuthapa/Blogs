/**
 * Builds the site, starts it with an empty test database and a fake mail service, then runs every
 * tests/*.test.mjs file against it. Needs a local MongoDB; see "Tests" in the README.
 */
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import { createServer } from "node:http";
import mongoose from "mongoose";

const DB_NAME = "blogDB"; // Same as constants.ts.
const mongoUri = (process.env.TEST_MONGODB_URI ?? "mongodb://127.0.0.1:27017").replace(/\/$/, "");
const NEXT = "node_modules/next/dist/bin/next";

const children = new Set();
let database;
let mailServer;

function start(args, env) {
  const child = spawn(process.execPath, args, { stdio: "inherit", env: { ...process.env, ...env } });
  children.add(child);
  child.once("exit", () => children.delete(child));
  return child;
}

async function run(args, env) {
  const [code] = await once(start(args, env), "exit");
  return code ?? 1;
}

/** The test data is wiped afterwards, so only a local and empty database is accepted. */
async function openDatabase() {
  if (!/^mongodb:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(mongoUri)) {
    throw new Error("TEST_MONGODB_URI must be a local address such as mongodb://127.0.0.1:27017");
  }
  const connection = await mongoose
    .createConnection(`${mongoUri}/${DB_NAME}`, { serverSelectionTimeoutMS: 5000 })
    .asPromise()
    .catch((cause) => {
      throw new Error(`No MongoDB found at ${mongoUri}. Start one first; see "Tests" in the README.`, { cause });
    });
  for (const name of ["users", "blogs"]) {
    if (await connection.collection(name).findOne()) {
      await connection.close();
      throw new Error(`${mongoUri}/${DB_NAME} already contains ${name}. Use an empty database for tests.`);
    }
  }
  return connection;
}

/** Keeps every email instead of sending it. Mail to fail@… is refused. GET returns all emails. */
async function startMail() {
  const mails = [];
  const server = createServer(async (request, response) => {
    let body = "";
    for await (const chunk of request) body += chunk;
    response.setHeader("content-type", "application/json");
    if (request.method === "GET") return response.end(JSON.stringify(mails));
    const mail = JSON.parse(body);
    if (mail.to.some(({ email }) => email.startsWith("fail@"))) {
      response.statusCode = 500;
      return response.end('{"errors":["refused by the test"]}');
    }
    mails.push(mail);
    response.end('{"success":true,"message_ids":["1"]}');
  });
  await once(server.listen(0, "127.0.0.1"), "listening");
  return server;
}

async function freePort() {
  const server = createServer().listen(0, "127.0.0.1");
  await once(server, "listening");
  const { port } = server.address();
  await new Promise((done) => server.close(done));
  return port;
}

async function waitUntilReady(url, app) {
  for (const end = Date.now() + 30_000; Date.now() < end; ) {
    if (app.exitCode !== null) throw new Error("The app stopped while starting");
    const response = await fetch(`${url}/api/blogs`).catch(() => null);
    if (response?.ok) return;
    await new Promise((done) => setTimeout(done, 200));
  }
  throw new Error("The app did not start within 30 seconds");
}

async function main() {
  database = await openDatabase();
  mailServer = await startMail();
  const port = await freePort();
  const url = `http://localhost:${port}`;
  // Real environment variables win over .env files, so real services are never used.
  const env = {
    MONGODB_URI: mongoUri,
    TOKEN_SECRET: randomBytes(32).toString("hex"),
    MAILTRAP_TOKEN: "test",
    NEXT_PUBLIC_APP_URL: url,
    TEST_URL: url,
    TEST_MAIL_PORT: String(mailServer.address().port),
    NEXT_TELEMETRY_DISABLED: "1",
  };

  if (await run([NEXT, "build"], env)) throw new Error("The build failed");

  const preload = new URL("./fake-mail.mjs", import.meta.url).href;
  const app = start(["--import", preload, NEXT, "start", "-H", "localhost", "-p", String(port)], env);
  await waitUntilReady(url, app);
  return run(["--test", "--test-reporter=spec", "tests/*.test.mjs"], env);
}

async function cleanUp() {
  for (const child of children) child.kill();
  mailServer?.close();
  // openDatabase() only returns a database that was empty, so this removes test data only.
  await database?.dropDatabase();
  await database?.close();
}

let exitCode = 1;
try {
  exitCode = await main();
} catch (error) {
  console.error(`\n${error.message}`);
} finally {
  await cleanUp();
}
process.exit(exitCode);
