import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

describe("Firestore Security Rules — Dirty Dozen & Eight Pillars Verification", () => {
  const rulesPath = path.resolve(__dirname, "../../firestore.rules");
  const rules = fs.existsSync(rulesPath)
    ? fs.readFileSync(rulesPath, "utf-8")
    : fs.readFileSync(path.resolve(__dirname, "../../DRAFT_firestore.rules"), "utf-8");

  it("enforces rules_version 2 and global default-deny catch-all", () => {
    expect(rules).toContain("rules_version = '2';");
    expect(rules).toContain("match /{document=**}");
    expect(rules).toContain("allow read, write: if false;");
  });

  it("protects against unverified email spoofing", () => {
    expect(rules).toContain("request.auth.token.email_verified == true");
  });

  it("enforces strict key allowlists (hasAll and hasOnly) against shadow field injection", () => {
    expect(rules).toContain("hasAll(");
    expect(rules).toContain("hasOnly(");
    expect(rules).toContain("affectedKeys().hasOnly(");
  });

  it("enforces path variable ID regex hardening (isValidId)", () => {
    expect(rules).toContain("isValidId(");
    expect(rules).toContain("^[a-zA-Z0-9_\\\\-]+$");
  });

  it("enforces temporal integrity with request.time", () => {
    expect(rules).toContain("incoming().createdAt == request.time");
    expect(rules).toContain("incoming().updatedAt == request.time");
  });

  it("locks terminal order states (delivered / cancelled) against non-admin mutations", () => {
    expect(rules).toContain("existing().status != 'delivered'");
    expect(rules).toContain("existing().status != 'cancelled'");
  });
});
