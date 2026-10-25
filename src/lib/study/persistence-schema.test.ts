import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CURRENT_STUDY_SCHEMA_VERSION,
  migratePersistedStudy,
  normalizePersistedStudy,
} from "./persistence-schema.ts";
import { DEFAULT_SETTINGS } from "./types.ts";

describe("study persistence schema", () => {
  it("migrates legacy payloads without schemaVersion", () => {
    const migrated = migratePersistedStudy({
      conversations: [{ id: "c1", title: "Chat", updatedAt: 1, messages: [] }],
      notes: [],
      cards: [],
      tasks: [],
      files: [],
      settings: { theme: "light" },
      activeId: "c1",
    });

    assert.equal(migrated.schemaVersion, CURRENT_STUDY_SCHEMA_VERSION);
    assert.equal(migrated.conversations.length, 1);
    assert.equal(migrated.activeId, "c1");
    assert.equal(migrated.settings.theme, "light");
    assert.equal(migrated.settings.font, DEFAULT_SETTINGS.font);
  });

  it("fills missing fields and merges settings with defaults", () => {
    const normalized = normalizePersistedStudy({
      schemaVersion: CURRENT_STUDY_SCHEMA_VERSION,
      conversations: [],
      settings: {
        theme: "light",
        customPalette: { bg: "#010203", accents: ["#1", 5] },
        courseOpened: { a: 3, b: "bad" },
      },
    });

    assert.deepEqual(normalized.notes, []);
    assert.deepEqual(normalized.cards, []);
    assert.deepEqual(normalized.pageMarks, []);
    assert.equal(normalized.settings.theme, "light");
    assert.equal(normalized.settings.accent, DEFAULT_SETTINGS.accent);
    assert.deepEqual(normalized.settings.customPalette, {
      bg: "#010203",
      accents: ["#1"],
    });
    assert.deepEqual(normalized.settings.courseOpened, { a: 3 });
  });

  it("filters invalid array entries and corrupted values", () => {
    const normalized = normalizePersistedStudy({
      conversations: [
        null,
        {
          id: "c1",
          title: "Valid",
          updatedAt: 5,
          messages: [
            { id: "m1", role: "user", text: "hello", createdAt: 1 },
            { id: 2, role: "assistant", text: "bad", createdAt: 1 },
          ],
        },
        { id: "c2", title: 7, updatedAt: 1, messages: [] },
      ],
      cards: [
        { id: "f1", front: "Q", back: "A", ease: "new", createdAt: 10 },
        { id: "f2", front: "Q", back: "A", ease: "bad", createdAt: 10 },
      ],
      tasks: [{ id: "t1", day: 1, hour: 9, title: "Study", detail: "Bio", color: "sage", icon: "book" }],
      settings: {},
    });

    assert.equal(normalized.conversations.length, 1);
    assert.equal(normalized.conversations[0].messages.length, 1);
    assert.equal(normalized.cards.length, 1);
    assert.equal(normalized.tasks.length, 1);
  });

  it("keeps valid activeId or falls back to first valid conversation", () => {
    const keep = normalizePersistedStudy({
      conversations: [
        { id: "c1", title: "A", updatedAt: 1, messages: [] },
        { id: "c2", title: "B", updatedAt: 2, messages: [] },
      ],
      activeId: "c2",
      settings: {},
    });
    assert.equal(keep.activeId, "c2");

    const fallback = normalizePersistedStudy({
      conversations: [
        { id: "c1", title: "A", updatedAt: 1, messages: [] },
        { id: "c2", title: "B", updatedAt: 2, messages: [] },
      ],
      activeId: "missing",
      settings: {},
    });
    assert.equal(fallback.activeId, "c1");
  });

  it("does not crash on completely invalid payloads", () => {
    assert.doesNotThrow(() => migratePersistedStudy("bad payload"));
    const normalized = migratePersistedStudy("bad payload");
    assert.equal(normalized.schemaVersion, CURRENT_STUDY_SCHEMA_VERSION);
    assert.deepEqual(normalized.conversations, []);
    assert.equal(normalized.activeId, null);
    assert.deepEqual(normalized.settings, DEFAULT_SETTINGS);
  });
});
