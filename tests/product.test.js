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

describe("Product API CRUD", () => {
  let productId;
  let name = faker.commerce.productName();
  let price = faker.datatype.number({ min: 100, max: 5000 });
  let shortDesc = faker.lorem.sentence();

  let testProduct = {
    name: name,
    price: price,
    description: shortDesc,
  };

  it("should create a new product", async () => {
    const res = await request(app).post("/api/products").send(testProduct);
    expect(res.statusCode).toBe(201);
    expect(res.body.name).toBe(testProduct.name);
    expect(res.body.price).toBe(testProduct.price);
    expect(res.body.description).toBe(testProduct.description);
    productId = res.body._id;
  });

  it("should get all products", async () => {
    const res = await request(app).get("/api/products");
    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBe(1);
  });

  it("should get a product by ID", async () => {
    const res = await request(app).get(`/api/products/${productId}`);
    expect(res.statusCode).toBe(200);
    expect(res.body._id).toBe(productId);
  });

  it("should update a product", async () => {
    name = faker.name.fullName();
    price = faker.datatype.number({ min: 100, max: 5000 });
    shortDesc = faker.lorem.sentence();

    const res = await request(app)
      .put(`/api/products/${productId}`)
      .send({ name, price, description: shortDesc });
    expect(res.statusCode).toBe(200);
    expect(res.body.name).toBe(name);
    expect(res.body.price).toBe(price);
    expect(res.body.description).toBe(shortDesc);
  });

  it("should delete a product", async () => {
    const res = await request(app).delete(`/api/products/${productId}`);
    expect(res.statusCode).toBe(204);
  });

  test("GET /api/products/:id 404 when not found", async () => {
    const id = new mongoose.Types.ObjectId();
    await request(app).get(`/api/products/${id}`).expect(404);
  });

  test("POST /api/products 400 on validation error", async () => {
    const res = await request(app)
      .post("/api/products")
      .send({ price: -5 })
      .expect(400);

    expect(res.body.error).toBeTruthy();
  });
});
