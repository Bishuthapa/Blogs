// Loaded before the app starts: sends requests for Mailtrap to the fake mail service in run.mjs.
import http from "node:http";
import https from "node:https";
import { syncBuiltinESMExports } from "node:module";

const realRequest = https.request;

https.request = function request(options, ...rest) {
  const host = typeof options === "string" ? options : options.hostname || options.host || options.href || "";
  if (!/mailtrap/.test(host)) return realRequest.call(this, options, ...rest);

  return http.request(
    { method: "POST", host: "127.0.0.1", port: process.env.TEST_MAIL_PORT, headers: options.headers },
    rest.find((argument) => typeof argument === "function")
  );
};

syncBuiltinESMExports();
