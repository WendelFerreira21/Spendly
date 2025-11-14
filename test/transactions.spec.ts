import { beforeAll, afterAll, it,describe} from "vitest";
import { app } from "../src/app.js";
import request from "supertest";

describe("Transactions routes", () => {
    beforeAll(async () => {
      await app.ready();
    })

    afterAll(async () => {
      await app.close();
    })

    it("Should be able to create a new transaction", async () => {
      await request (app.server)
       .post("/transactions")
       .send({
          title: "New Transaction",
          amount: 500,
          type: "credit"
       }).expect(201);
    })

})
