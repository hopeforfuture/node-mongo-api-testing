const mongoose = require("mongoose");
const request = require("supertest");
const { MongoMemoryServer } = require("mongodb-memory-server");
const { faker } = require("@faker-js/faker");
const app = require("../server");

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  await mongoServer.stop();
});

describe("User API CRUD", () => {
  let userId;
  let testUser = {
    name: faker.name.fullName(),
    email: faker.internet.email(),
  };
  let name;

  it("should create a new user", async () => {
    const res = await request(app).post("/api/users").send(testUser);
    expect(res.statusCode).toBe(201);
    expect(res.body.name).toBe(testUser.name);
    userId = res.body._id;
  });

  it("should get all users", async () => {
    const res = await request(app).get("/api/users");
    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBe(1);
  });

  it("should get a user by ID", async () => {
    const res = await request(app).get(`/api/users/${userId}`);
    expect(res.statusCode).toBe(200);
    expect(res.body._id).toBe(userId);
  });

  it("should update a user", async () => {
    name = faker.name.fullName();
    const res = await request(app)
      .put(`/api/users/${userId}`)
      .send({ name: name });
    expect(res.statusCode).toBe(200);
    expect(res.body.name).toBe(name);
  });

  it("should delete a user", async () => {
    const res = await request(app).delete(`/api/users/${userId}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.message).toBe("User deleted successfully.");
  });
});
