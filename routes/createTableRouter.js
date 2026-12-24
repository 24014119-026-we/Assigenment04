const express = require("express");
const db = require("../db");

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function createTableRouter(tableName) {
  const router = express.Router();
  const table = `"${tableName}"`;

  router.get("/", (req, res) => {
    const records = db.prepare(`SELECT id, name, createdAt FROM ${table} ORDER BY id`).all();
    res.json(records);
  });

  router.post("/", (req, res) => {
    if (!isRecord(req.body) || typeof req.body.name !== "string" || !req.body.name.trim()) {
      return res.status(400).json({ error: "name must be a non-empty string" });
    }

    if (req.body.createdAt !== undefined && typeof req.body.createdAt !== "string") {
      return res.status(400).json({ error: "createdAt must be a string" });
    }

    let result;
    if (req.body.createdAt === undefined) {
      result = db.prepare(`INSERT INTO ${table} (name) VALUES (?)`).run(req.body.name.trim());
    } else {
      result = db
        .prepare(`INSERT INTO ${table} (name, createdAt) VALUES (?, ?)`)
        .run(req.body.name.trim(), req.body.createdAt);
    }

    const record = db.prepare(`SELECT id, name, createdAt FROM ${table} WHERE id = ?`).get(result.lastInsertRowid);
    res.status(201).json(record);
  });

  router.put("/:id", (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) {
      return res.status(400).json({ error: "id must be a positive integer" });
    }
    if (!isRecord(req.body)) {
      return res.status(400).json({ error: "request body must be a JSON object" });
    }

    const updates = [];
    const values = [];
    if (Object.prototype.hasOwnProperty.call(req.body, "name")) {
      if (typeof req.body.name !== "string" || !req.body.name.trim()) {
        return res.status(400).json({ error: "name must be a non-empty string" });
      }
      updates.push("name = ?");
      values.push(req.body.name.trim());
    }
    if (Object.prototype.hasOwnProperty.call(req.body, "createdAt")) {
      if (typeof req.body.createdAt !== "string") {
        return res.status(400).json({ error: "createdAt must be a string" });
      }
      updates.push("createdAt = ?");
      values.push(req.body.createdAt);
    }
    if (updates.length === 0) {
      return res.status(400).json({ error: "provide name or createdAt to update" });
    }

    values.push(id);
    const result = db.prepare(`UPDATE ${table} SET ${updates.join(", ")} WHERE id = ?`).run(...values);
    if (result.changes === 0) {
      return res.status(404).json({ error: "record not found" });
    }

    const record = db.prepare(`SELECT id, name, createdAt FROM ${table} WHERE id = ?`).get(id);
    res.json(record);
  });

  router.delete("/:id", (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) {
      return res.status(400).json({ error: "id must be a positive integer" });
    }

    const result = db.prepare(`DELETE FROM ${table} WHERE id = ?`).run(id);
    if (result.changes === 0) {
      return res.status(404).json({ error: "record not found" });
    }

    res.json({ message: "record deleted" });
  });

  return router;
}

module.exports = createTableRouter;
