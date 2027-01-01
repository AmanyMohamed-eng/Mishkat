import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import jwt from "jsonwebtoken";
import User from "../modules/users/user.model.js";

const secret = "mishkat-integration-test-secret-at-least-32-characters";
process.env.MONGODB_URI ??= "mongodb://127.0.0.1:27017/mishkat_test";
process.env.JWT_ACCESS_SECRET ??= secret;
process.env.CLIENT_URL ??= "http://localhost:4200";
process.env.NODE_ENV = "test";

const protectedEndpoints = [
  "/api/v1/azkar/admin",
  "/api/v1/duas/admin",
  "/api/v1/hadith/admin",
  "/api/v1/seerah/admin/periods",
  "/api/v1/companions/admin",
  "/api/v1/prophets/admin",
  "/api/v1/asma/admin",
  "/api/v1/quran/admin/tafsir",
  "/api/v1/admin/Tafsir/507f1f77bcf86cd799439011/status",
];

test("all admin resource routes reject unauthenticated requests", async () => {
  const { default: app } = await import("../app.js");
  const server = createServer(app);
  await new Promise<void>((resolve) => server.listen(0, resolve));
  const address = server.address() as AddressInfo;
  try {
    for (const endpoint of protectedEndpoints) {
      const response = await fetch(`http://127.0.0.1:${address.port}${endpoint}`);
      assert.equal(response.status, 401, `${endpoint} must require authentication`);
    }
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((error) => error ? reject(error) : resolve()),
    );
  }
});

test("all admin resource routes reject authenticated non-admin users", async () => {
  const { default: app } = await import("../app.js");
  const originalFindById = User.findById;
  User.findById = (async () => ({ isActive: true, role: "user" })) as unknown as typeof User.findById;
  const token = jwt.sign(
    { sub: "507f1f77bcf86cd799439011" },
    process.env.JWT_ACCESS_SECRET!,
    { expiresIn: "5m" },
  );
  const server = createServer(app);
  await new Promise<void>((resolve) => server.listen(0, resolve));
  const address = server.address() as AddressInfo;
  try {
    for (const endpoint of protectedEndpoints) {
      const response = await fetch(`http://127.0.0.1:${address.port}${endpoint}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      assert.equal(response.status, 403, `${endpoint} must reject non-admin users`);
    }
  } finally {
    User.findById = originalFindById;
    await new Promise<void>((resolve, reject) =>
      server.close((error) => error ? reject(error) : resolve()),
    );
  }
});
