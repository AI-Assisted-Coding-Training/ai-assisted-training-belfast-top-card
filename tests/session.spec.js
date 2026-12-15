const { test, expect } = require("@playwright/test");

const alice = { id: "a", name: "Alice", hasVoted: false };
const bob = { id: "b", name: "Bob", hasVoted: false };
const room = "abcd-1234";

function state(users, hostId = "a", votes = null) {
  return { type: "state", hostId, users, revealed: votes !== null, votes };
}

let sockets;
let actions;

test.beforeEach(async ({ page }) => {
  sockets = [];
  actions = [];
  await page.routeWebSocket(/.*/, socket => {
    socket.onMessage(data => actions.push(JSON.parse(data)));
    sockets.push(socket);
  });
});

async function enter(page, name = "Alice", code = null) {
  await page.goto(code === null ? "/" : `/?room=${code}`);
  await page.getByLabel("Your display name").fill(name);
  await page.getByRole("button", { name: code === null ? "CREATE SESSION" : "JOIN SESSION" }).click();
  await expect(page.getByRole("status")).toContainText("Waiting for the session state");
  const url = new URL(sockets[0].url());
  expect(url.origin + url.pathname).toBe("wss://planning-poker-backend-ymq7.onrender.com/ws");
  expect(url.searchParams.get("name")).toBe(name.trim());
  if (code !== null) expect(url.searchParams.get("room")).toBe(code);
  return url.searchParams.get("room");
}

function send(message) {
  sockets.at(-1).send(JSON.stringify(message));
}

function welcome(userId = "a") {
  send({ type: "welcome", userId });
}

async function tabTo(page, locator, limit = 20) {
  for (let index = 0; index < limit; index += 1) {
    await page.keyboard.press("Tab");
    if (await locator.evaluate(element => element === document.activeElement)) return;
  }
  throw new Error(`Could not reach ${await locator.getAttribute("id")} with Tab`);
}

test("create a room, wait for the snapshot and copy the invitation", async ({ page, baseURL }) => {
  await page.addInitScript(() => {
    navigator.clipboard.writeText = async text => { window.copied = text; };
  });
  const code = await enter(page, "  A & B  ");
  expect(code).toMatch(/^[a-f0-9]{4}(-[a-f0-9]{4}){2}$/);
  welcome();
  await expect(page.getByLabel("Session share link")).toBeHidden();
  send(state([{ ...alice, name: "A & B" }]));
  const invite = `${baseURL}/?room=${code}`;
  await expect(page).toHaveURL(invite);
  await expect(page.locator("#session-id")).toHaveText(code);
  await expect(page.getByLabel("Session share link")).toHaveValue(invite);
  await expect(page.locator("#session-qr")).toBeVisible();
  await expect(page.locator("#session-qr")).toHaveAttribute("aria-label", `Session QR code encoding ${invite}`);
  await expect(page.locator("#session-qr img")).toBeVisible();
  await page.getByRole("button", { name: "COPY LINK" }).click();
  await expect(page.getByRole("status")).toContainText("Session link copied");
  expect(await page.evaluate(() => window.copied)).toBe(invite);
});

test("complete the core session actions with keyboard controls", async ({ page }) => {
  await page.goto("/");
  const name = page.getByLabel("Your display name");
  await name.fill("Alice");
  await name.press("Tab");
  await expect(page.getByRole("button", { name: "CREATE SESSION" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toContainText("Waiting for the session state");
  welcome();
  send(state([alice]));

  const vote = page.getByRole("button", { name: "5", exact: true });
  await tabTo(page, vote);
  await expect(vote).toBeFocused();
  await page.keyboard.press("Enter");
  await expect.poll(() => actions).toEqual([{ type: "vote", value: "5" }]);

  send(state([{ ...alice, hasVoted: true }]));
  const reveal = page.getByRole("button", { name: "REVEAL VOTES" });
  await tabTo(page, reveal);
  await page.keyboard.press("Enter");
  await expect.poll(() => actions).toEqual([
    { type: "vote", value: "5" },
    { type: "reveal" }
  ]);

  send(state([{ ...alice, hasVoted: true }], "a", { a: "5" }));
  const reset = page.getByRole("button", { name: "RESET VOTES" });
  await expect(page.getByRole("button", { name: "5", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "8", exact: true })).toHaveAttribute("aria-pressed", "false");
  await tabTo(page, reset);
  await page.keyboard.press("Enter");
  await expect.poll(() => actions).toEqual([
    { type: "vote", value: "5" },
    { type: "reveal" },
    { type: "reset" }
  ]);
});

test("join a session with keyboard controls", async ({ page }) => {
  await page.goto(`/?room=${room}`);
  const name = page.getByLabel("Your display name");
  await name.fill("Bob");
  await name.press("Enter");
  await expect(page.getByRole("status")).toContainText("Waiting for the session state");
  await expect.poll(() => sockets).toHaveLength(1);
  expect(new URL(sockets[0].url()).searchParams.get("room")).toBe(room);
});

test("select the invitation for manual copying when clipboard access fails", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.clipboard.writeText = async () => { throw new Error("Denied"); };
  });
  await enter(page);
  welcome();
  send(state([alice]));
  await page.getByRole("button", { name: "COPY LINK" }).click();
  await expect(page.getByRole("status")).toContainText("copy it manually");
  expect(await page.evaluate(() => window.getSelection().toString())).toBe(page.url());
});

test("reject blank or overlong names and accept 32 characters after trimming", async ({ page }) => {
  await page.goto(`/?room=${room}`);
  const name = page.getByLabel("Your display name");
  await page.getByRole("button", { name: "JOIN SESSION" }).click();
  await expect(name).toBeFocused();
  await name.fill("   ");
  await name.press("Enter");
  await expect(page.getByRole("status")).toContainText("between 1 and 32");
  expect(sockets).toHaveLength(0);
  await name.fill("a".repeat(33));
  await name.press("Enter");
  await expect(page.getByRole("status")).toContainText("between 1 and 32");
  expect(sockets).toHaveLength(0);
  const validName = "a".repeat(32);
  await name.fill(` ${validName} `);
  await name.press("Enter");
  await expect(page.getByRole("status")).toContainText("Waiting for the session state");
  await expect.poll(() => sockets.length).toBe(1);
  expect(new URL(sockets[0].url()).searchParams.get("name")).toBe(validName);
});

test("invalid invitations offer a route back home without connecting", async ({ page }) => {
  for (const code of ["", "abc", "ABCD", "abcd--1234", "a".repeat(33), "abcd-".repeat(25) + "abcd"]) {
    await page.goto(`/?room=${code}`);
    await expect(page.getByRole("heading", { name: "Invalid session link" })).toBeVisible();
    await expect(page.getByLabel("Your display name")).toBeHidden();
  }
  await page.getByRole("link", { name: "Start a new session" }).click();
  await expect(page.getByRole("button", { name: "CREATE SESSION" })).toBeVisible();
  expect(sockets).toHaveLength(0);
});

test("room creation fails visibly without secure randomness", async ({ page }) => {
  await page.addInitScript(() => { window.crypto.getRandomValues = undefined; });
  await page.goto("/");
  await page.getByLabel("Your display name").fill("Alice");
  await page.getByRole("button", { name: "CREATE SESSION" }).click();
  await expect(page.getByRole("status")).toContainText("Secure random room IDs");
  expect(sockets).toHaveLength(0);
});

test("join as a participant, replace the roster and promote the remaining user", async ({ page }) => {
  await enter(page, "Bob", room);
  welcome("b");
  send(state([alice, bob]));
  const roster = page.getByRole("listitem");
  await expect(roster).toHaveText(["Alice (organizer)", "Bob"]);
  await expect(page.getByText("Participants: 2")).toBeVisible();
  await expect(page.getByText("You joined as a participant.")).toBeVisible();
  await expect(page.getByLabel("Session share link")).toBeHidden();
  await expect(page.locator("#session-qr")).toBeHidden();
  await expect(page.locator("#organizer-controls")).toBeHidden();
  send(state([bob], "b"));
  await expect(roster).toHaveText(["Bob (organizer)"]);
  await expect(page.getByText("Participants: 1")).toBeVisible();
  await expect(page.getByLabel("Session share link")).toHaveValue(page.url());
  await expect(page.locator("#session-qr")).toBeVisible();
  await expect(page.locator("#session-qr img")).toBeVisible();
  await expect(page.locator("#organizer-controls")).toBeVisible();
});

test("organizer sends reveal and reset actions and follows server state", async ({ page }) => {
  await enter(page);
  welcome();
  send(state([alice]));
  const reveal = page.getByRole("button", { name: "REVEAL VOTES" });
  const reset = page.getByRole("button", { name: "RESET VOTES" });
  await expect(reveal).toBeEnabled();
  await expect(reset).toBeDisabled();
  send(state([alice, { ...bob, hasVoted: true }]));
  await expect(reset).toBeEnabled();
  send(state([alice]));
  await expect(reset).toBeDisabled();
  const voted = { ...alice, hasVoted: true };
  send(state([voted]));
  await expect(reset).toBeEnabled();
  await reveal.click();
  await expect.poll(() => actions).toEqual([{ type: "reveal" }]);
  send(state([voted], "a", { a: "5" }));
  const summary = page.locator("#round-summary");
  await expect(summary.locator("li")).toHaveText(["Alice5"]);
  await expect(reveal).toBeDisabled();
  await reset.click();
  await expect.poll(() => actions).toEqual([{ type: "reveal" }, { type: "reset" }]);
  await expect(summary).toBeVisible();
  await expect(page.getByRole("button", { name: "5", exact: true })).toBeDisabled();
  send(state([alice]));
  await expect(summary).toBeHidden();
  await expect(summary.locator("li")).toHaveCount(0);
  await expect(reset).toBeDisabled();
  await expect(reveal).toBeEnabled();
  send(state([alice], "a", {}));
  await expect(reset).toBeEnabled();
});

test("a participant cannot reset but can vote privately in the next round", async ({ page }) => {
  await enter(page, "Bob", room);
  welcome("b");
  const bobVoted = { ...bob, hasVoted: true };
  const summary = page.locator("#round-summary");
  send(state([alice, bobVoted], "a", { b: "8" }));
  await expect(summary.locator("li")).toHaveText(["Bob8"]);
  await expect(page.getByRole("button", { name: "RESET VOTES" })).toBeHidden();
  await page.locator("#reset-button").dispatchEvent("click");
  await expect(page.getByRole("status")).toContainText("Only the organizer can reset votes.");

  send(state([alice, bob]));
  await expect(summary).toBeHidden();
  await expect(summary.locator("li")).toHaveCount(0);
  await expect(page.getByText("Choose a card or skip.", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "3", exact: true }).click();
  await expect.poll(() => actions).toEqual([{ type: "vote", value: "3" }]);
  send(state([alice, bobVoted]));
  await expect(page.getByText("Your vote is submitted. You can change it before reveal.")).toBeVisible();
  await expect(summary).toBeHidden();
  await expect(summary.locator("li")).toHaveCount(0);
  send(state([alice, bobVoted], "a", { b: "3" }));
  await expect(summary.locator("li")).toHaveText(["Bob3"]);
});

test("voting and revealed results follow successive snapshots", async ({ page }) => {
  await enter(page);
  welcome();
  send(state([alice, bob]));
  const summary = page.locator("#round-summary");
  const cards = page.locator(".vote-card");
  await expect(summary).toBeHidden();
  await page.getByRole("button", { name: "5", exact: true }).click();
  await expect.poll(() => actions).toEqual([{ type: "vote", value: "5" }]);
  send(state([{ ...alice, hasVoted: true }, { ...bob, hasVoted: true }]));
  await expect(page.getByText("Your vote is submitted. You can change it before reveal.")).toBeVisible();
  await expect(summary).toBeHidden();
  send(state([{ ...alice, hasVoted: true }, { ...bob, hasVoted: true }], "a", { a: "5", b: "8" }));
  await expect(summary).toBeVisible();
  await expect(summary.locator("li")).toHaveText(["Alice5", "Bob8"]);
  await expect(summary.locator(".vote-warrior")).toHaveCount(0);
  for (const card of await cards.all()) await expect(card).toBeDisabled();
  send(state([{ ...bob, hasVoted: true }], "b", { b: "8" }));
  await expect(summary.locator("li")).toHaveText(["Bob8"]);
  send(state([bob], "b"));
  await expect(summary).toBeHidden();
  await expect(summary.locator("li")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "5", exact: true })).toBeEnabled();
});

test("show warriors above tied extreme scores only after reveal and clear them on reset", async ({ page }) => {
  await enter(page);
  welcome();
  const users = [
    alice, bob, { id: "c", name: "Charlie" }, { id: "d", name: "Dana" }, { id: "e", name: "Em" }
  ].map(user => ({ ...user, hasVoted: true }));
  send(state(users));

  const summary = page.locator("#round-summary");
  const warriors = summary.locator(".vote-warrior");
  await expect(page.getByRole("button", { name: "RESET VOTES" })).toBeEnabled();
  await expect(warriors).toHaveCount(0);

  send(state(users, "a", { a: "1", b: "5", c: "3", d: "5", e: "skip" }));
  await expect(summary.locator("li")).toHaveText(["Alice1", "Bob5", "Charlie3", "Dana5", "Emskip"]);
  await expect(summary.locator("li").filter({ has: page.locator(".vote-warrior") }))
    .toHaveText(["Alice1", "Bob5", "Dana5"]);
  for (const warrior of await warriors.all()) {
    await expect(warrior).toBeVisible();
    const picture = await warrior.boundingBox();
    const name = await warrior.locator("+ span").boundingBox();
    expect(picture.y + picture.height).toBeLessThanOrEqual(name.y);
  }

  send(state(users.map(user => ({ ...user, hasVoted: false }))));
  await expect(summary).toBeHidden();
  await expect(warriors).toHaveCount(0);
});

test("surface service and unsupported responses without leaving the session", async ({ page }) => {
  await enter(page);
  welcome();
  send(state([alice]));
  for (const [message, text] of [
    [{ type: "error", message: "Votes are already revealed" }, "Votes are already revealed"],
    [{ type: "error" }, "invalid error response"],
    [{ type: "unknown" }, "unsupported response"]
  ]) {
    send(message);
    await expect(page.getByRole("status")).toContainText(text);
    await expect(page.getByRole("listitem")).toHaveText("Alice (organizer)");
  }
});

for (const payload of ["not JSON", "null", '{"type":"welcome"}', '{"type":"state"}']) {
  test(`reconnect after invalid response: ${payload}`, async ({ page }) => {
    await page.clock.install();
    await enter(page);
    sockets[0].send(payload);
    await expect(page.getByRole("status")).toContainText("Connection lost");
    await page.clock.fastForward(1000);
    await expect.poll(() => sockets.length).toBe(2);
  });
}

test("reconnect with a fresh identity without retaining organizer privileges", async ({ page }) => {
  await page.clock.install();
  await enter(page, "Alice", room);
  welcome();
  send(state([{ ...alice, hasVoted: true }, bob]));
  await expect(page.getByRole("button", { name: "RESET VOTES" })).toBeEnabled();
  await sockets[0].close({ code: 1001, reason: "server_shutdown" });
  await expect(page.locator("#session-view")).toBeHidden();
  await page.clock.fastForward(1000);
  await expect.poll(() => sockets.length).toBe(2);
  expect(sockets[1].url()).toBe(sockets[0].url());
  welcome("c");
  await expect(page.locator("#session-view")).toBeHidden();
  send(state([bob, { ...alice, id: "c" }], "b"));
  await expect(page.getByRole("listitem")).toHaveText(["Bob (organizer)", "Alice"]);
  await expect(page.locator("#organizer-controls")).toBeHidden();
  await expect(page.getByLabel("Session share link")).toBeHidden();
  expect(actions).toEqual([]);
  send(state([{ ...alice, id: "c" }], "c"));
  await expect(page.getByRole("button", { name: "RESET VOTES" })).toBeDisabled();
});

test("back off five times then allow a manual retry", async ({ page }) => {
  await page.clock.install({ time: new Date("2025-01-01T00:00:00Z") });
  await page.clock.pauseAt(new Date("2025-01-01T00:01:00Z"));
  await enter(page);
  for (const seconds of [1, 2, 4, 8, 16]) {
    const count = sockets.length;
    await sockets.at(-1).close();
    await expect(page.getByRole("status")).toContainText(`Trying again in ${seconds} seconds`);
    await page.clock.fastForward(seconds * 1000 - 1);
    expect(sockets).toHaveLength(count);
    await page.clock.fastForward(1);
    await expect.poll(() => sockets.length).toBe(count + 1);
  }
  await sockets.at(-1).close();
  await expect(page.getByText("Disconnected", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "TRY CONNECTION AGAIN" }).click();
  await expect.poll(() => sockets.length).toBe(7);
  welcome();
  send(state([alice]));
  await expect(page.getByRole("listitem")).toHaveText("Alice (organizer)");
});
