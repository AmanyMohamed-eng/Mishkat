import test from "node:test";
import assert from "node:assert/strict";
import User from "../modules/users/user.model.js";
import { requireAdmin } from "../modules/auth/role.middleware.js";
import {
  canTransitionContentStatus,
  CONTENT_STATUSES,
} from "../shared/content-status.js";
import { createAsmaNameSchema, updateAsmaNameSchema } from "../modules/asma-ul-husna/asma.admin.validation.js";
import { createTafsirSchema, updateTafsirSchema } from "../modules/quran/tafsir.admin.validation.js";

test("content status workflow only allows declared transitions", () => {
  assert.deepEqual(CONTENT_STATUSES, ["draft", "under_review", "approved", "published", "archived"]);
  assert.equal(canTransitionContentStatus("draft", "under_review"), true);
  assert.equal(canTransitionContentStatus("approved", "published"), true);
  assert.equal(canTransitionContentStatus("published", "draft"), false);
  assert.equal(canTransitionContentStatus("draft", "published"), false);
  assert.equal(canTransitionContentStatus("archived", "draft"), true);
});

test("Asma create payload rejects client-controlled status", () => {
  const valid = {
    order: 1,
    nameArabic: "الرَّحْمَٰن",
    transliteration: "Ar-Rahman",
    meaning: "The Most Merciful",
    explanation: "A test explanation.",
    references: [],
    video: null,
  };
  assert.equal(createAsmaNameSchema.safeParse(valid).success, true);
  assert.equal(createAsmaNameSchema.safeParse({ ...valid, status: "published" }).success, false);
  assert.equal(updateAsmaNameSchema.safeParse({ status: "under_review" }).success, true);
  assert.equal(updateAsmaNameSchema.safeParse({ status: "invalid" }).success, false);
});

test("Tafsir create payload validates ayah range and excludes status", () => {
  const valid = {
    sourceKey: "sample-source-1",
    surahNumber: 1,
    ayahNumber: 1,
    ayahNumbers: [1, 2],
    sourceName: "Sample Tafsir",
    author: "Sample Author",
    text: "Sample tafsir text.",
  };
  assert.equal(createTafsirSchema.safeParse(valid).success, true);
  assert.equal(createTafsirSchema.safeParse({ ...valid, status: "published" }).success, false);
  assert.equal(createTafsirSchema.safeParse({ ...valid, ayahNumbers: [2, 3] }).success, false);
  assert.equal(updateTafsirSchema.safeParse({ status: "approved" }).success, true);
});

test("admin role middleware rejects users without the admin role", async () => {
  const originalFindById = User.findById;
  const mockUser = { isActive: true, role: "user" };
  (User as unknown as { findById: (...args: unknown[]) => Promise<typeof mockUser> }).findById =
    async () => mockUser;

  let statusCode = 0;
  let responseBody: unknown;
  let nextCalled = false;
  const req = { userId: "507f1f77bcf86cd799439011" } as never;
  const res = {
    status(code: number) { statusCode = code; return this; },
    json(body: unknown) { responseBody = body; return this; },
  } as never;
  try {
    await requireAdmin(req, res, (() => { nextCalled = true; }) as never);
    assert.equal(statusCode, 403);
    assert.deepEqual(responseBody, { success: false, message: "Forbidden" });
    assert.equal(nextCalled, false);
  } finally {
    User.findById = originalFindById;
  }
});

test("admin role middleware allows an active admin", async () => {
  const originalFindById = User.findById;
  const mockUser = { isActive: true, role: "admin" };
  (User as unknown as { findById: (...args: unknown[]) => Promise<typeof mockUser> }).findById =
    async () => mockUser;

  let statusCode = 0;
  let nextCalled = false;
  const req = { userId: "507f1f77bcf86cd799439011" } as never;
  const res = {
    status(code: number) { statusCode = code; return this; },
    json() { return this; },
  } as never;
  try {
    await requireAdmin(req, res, (() => { nextCalled = true; }) as never);
    assert.equal(nextCalled, true);
    assert.equal(statusCode, 0);
  } finally {
    User.findById = originalFindById;
  }
});
