const express = require("express");
const { createQuoteFunction } = require("./createQouteinMonday.js");
const { updateQuoteFunction } = require("./updateQouteinMonday.js");
const testingRoutes = require("./testingRoutes.js");

// Create an Express app and listen for incoming requests on port 3000
const app = express();
const router = express.Router();
const port = 3000;

// Use middleware to parse incoming requests with JSON and URL-encoded payloads
app.use(express.json());
app.use(express.urlencoded());

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send("Internal Server Error");
});

// Handle GET requests to the root URL
router.get("/", (req, res) => {
  res.send("Welcome to the Webhook Server!");
});

// Handle POST requests to specific URLs i.e. webhook endpoints
router.post("/simpro-create-quote", async (req, res) => {
  console.log(req.body);
  const quote_id = req.body.reference.quoteID;
  console.log("quote_id", quote_id);
  await createQuoteFunction(quote_id);
  res.send("Webhook created successfully received.");
});

router.post("/simpro-update-quote", async (req, res) => {
  console.log(req.body);
  const quote_id = req.body.reference.quoteID;
  console.log("quote_id", quote_id);
  await updateQuoteFunction(quote_id);
  res.send("Webhook updated successfully received.");
});
router.post("/monday-update-webhook", async (req, res) => {
  // console.log(req.body);

  res.status(200).send(" Monday Webhook updated successfully received.");
});
// Mount the router middleware
app.use(router);
app.use(testingRoutes);

// Start the server and listen for incoming connections
app.listen(port, () => {
  console.log(`Server running at https://localhost:${port}/`);
});
