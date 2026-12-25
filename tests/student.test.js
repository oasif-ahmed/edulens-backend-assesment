import assert from "node:assert/strict";
import test from "node:test";
import express from "express";
import { studentRoutes } from "../src/modules/student/student.route.js";
import { extractNoteUpdates } from "../src/modules/student/student.service.js";
function createTestApp() {
    const app = express();
    app.use(express.json());
    app.use("/", studentRoutes);
    return app;
}
test("POST /students/:id/updates rejects blank note with 400", async () => {
    const app = createTestApp();
    const server = app.listen(0);
    const { port } = server.address();
    try {
        const res = await fetch(`http://localhost:${port}/students/stu_1/updates`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ note: "   " }),
        });
        const body = (await res.json());
        assert.equal(res.status, 400);
        assert.equal(body.success, false);
        assert.match(body.message, /non-empty/i);
    }
    finally {
        server.close();
    }
});
test("POST /students/:id/updates rejects super long note (>100 chars) with 400", async () => {
    const app = createTestApp();
    const server = app.listen(0);
    const { port } = server.address();
    try {
        const longNote = "a".repeat(101);
        const res = await fetch(`http://localhost:${port}/students/stu_1/updates`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ note: longNote }),
        });
        const body = (await res.json());
        assert.equal(res.status, 400);
        assert.equal(body.success, false);
        assert.match(body.message, /too long/i);
    }
    finally {
        server.close();
    }
});
test("extractNoteUpdates extracts structured updates cleanly without crashing", async () => {
    const result = await extractNoteUpdates("I dropped biology club, built a Discord bot in TypeScript, and now want a remote backend internship.");
    assert.ok(Array.isArray(result.add.skills));
    assert.ok(Array.isArray(result.add.experiences));
    assert.ok(Array.isArray(result.add.goals));
    assert.ok(Array.isArray(result.remove.interests));
});
//# sourceMappingURL=student.test.js.map