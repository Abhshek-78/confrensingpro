import assert from "node:assert/strict";
import test from "node:test";
import bcrypt from "bcrypt";
import { User } from "../src/models/userSchema.js";
import { login, register } from "../src/controller/usercontroler.js";

const createResponse = () => ({
  statusCode: null,
  body: null,
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(body) {
    this.body = body;
    return this;
  },
});

test("registration normalizes email and stores email as the legacy unique username", async (t) => {
  t.mock.method(User, "findOne", async () => null);
  let savedUser;
  t.mock.method(User, "create", async (user) => {
    savedUser = user;
    return user;
  });

  const response = createResponse();
  await register({
    body: {
      name: "Test Person",
      email: "  Test.Person@example.com ",
      password: "StrongPass1!",
    },
  }, response);

  assert.equal(response.statusCode, 201);
  assert.equal(savedUser.email, "test.person@example.com");
  assert.equal(savedUser.username, "test.person@example.com");
  assert.equal(savedUser.password, "StrongPass1!");
});

test("registration rejects a password the browser must also reject", async (t) => {
  t.mock.method(User, "findOne", async () => null);
  t.mock.method(User, "create", async () => {
    assert.fail("A weak password must not create an account.");
  });

  const response = createResponse();
  await register({
    body: {
      name: "Test Person",
      email: "person@example.com",
      password: "lowercase1!",
    },
  }, response);

  assert.equal(response.statusCode, 400);
  assert.equal(response.body.message, "Password does not meet security requirements.");
});

test("login authenticates by email and returns a saved session token", async (t) => {
  const passwordHash = await bcrypt.hash("StrongPass1!", 4);
  let query;
  let saved = false;
  const user = {
    password: passwordHash,
    save: async () => { saved = true; },
  };
  t.mock.method(User, "findOne", async (filter) => {
    query = filter;
    return user;
  });

  const response = createResponse();
  await login({
    body: { email: "PERSON@example.com", password: "StrongPass1!" },
  }, response);

  assert.deepEqual(query, {
    $or: [
      { email: "person@example.com" },
      { username: "person@example.com" },
    ],
  });
  assert.equal(response.statusCode, 200);
  assert.equal(response.body.token.length, 64);
  assert.equal(saved, true);
});

test("login rejects invalid credentials without revealing whether the email exists", async (t) => {
  t.mock.method(User, "findOne", async () => null);

  const response = createResponse();
  await login({
    body: { email: "person@example.com", password: "WrongPass1!" },
  }, response);

  assert.equal(response.statusCode, 401);
  assert.equal(response.body.message, "Invalid email or password.");
});
