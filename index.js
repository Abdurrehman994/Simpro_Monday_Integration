const express = require("express");
const { createQuoteFunction } = require("./createQouteinMonday.js");
const { updateQuoteFunction } = require("./updateQouteinMonday.js");
const {
  updateSimproQoute,
  updatezSimproQoute,
} = require("./updateSimproQoute.js");
const testingRoutes = require("./testingRoutes.js");
const db = require("./db");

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
  const insertQuery =
    "INSERT INTO webhook_calls (quote_id, body, type, platform)VALUES (?, ?, ?, ?)";
  const params = [quote_id, JSON.stringify(req.body), "created", "simpro"];
  // console.log("params", params);
  db.executeQuery(insertQuery, params)
    .then(([rows, fields]) => {
      // Handle query results
      // console.log("rows", rows);
    })
    .catch((err) => {
      // Handle errors
      console.log(err.message);
    });

  // const pool = await getConnection();
  // await pool.query(insertQuery, [
  //   quote_id,
  //   JSON.stringify(req.body),
  //   "created",
  //   "simpro",
  // ]);
  // pool.close();
  await createQuoteFunction(quote_id);
  res.send("Webhook created successfully received.");
});

router.post("/simpro-update-quote", async (req, res) => {
  console.log(req.body);
  const quote_id = req.body.reference.quoteID;
  console.log("quote_id", quote_id);
  const insertQuery = `
    INSERT INTO webhook_calls (quote_id, body, type, platform)
    VALUES (?, ?, ?, ?);
  `;
  const params = [quote_id, JSON.stringify(req.body), "updated", "simpro"];
  // console.log("params", params);
  db.executeQuery(insertQuery, params)
    .then(([rows, fields]) => {
      // Handle query results
      // console.log("rows", rows);
    })
    .catch((err) => {
      // Handle errors
      console.log(err.message);
    });

  //   const pool = await getConnection();
  // await pool.query(insertQuery, [
  //   quote_id,
  //   JSON.stringify(req.body),
  //   "updated",
  //   "simpro",
  // ]);
  //   pool.close();
  await updateQuoteFunction(quote_id);
  res.send("Webhook updated successfully received.");
});
router.post("/monday-update-webhook", async (req, res) => {
  // console.log(JSON.stringify(req.body, 0, 2));
  const pulseName = req.body.event.pulseName;
  console.log("pulseName", pulseName);
  const linkedPulseIds = req.body.event.value.linkedPulseIds;
  if (linkedPulseIds) {
    const statusId = linkedPulseIds[0].linkedPulseId;
    console.log("pulseId", statusId);
    const insertQuery = `
      INSERT INTO webhook_calls (quote_id, body, type, platform)
      VALUES (?, ?, ?, ?);
    `;
    const params = [pulseName, JSON.stringify(req.body), "updated", "monday"];
    // console.log("params", params);
    db.executeQuery(insertQuery, params)
      .then(([rows, fields]) => {
        // Handle query results
        // console.log("rows", rows);
      })
      .catch((err) => {
        // Handle errors
        console.log(err.message);
      });

    //   const pool = await getConnection();
    // await pool.query(insertQuery, [
    //   pulseName,
    //   JSON.stringify(req.body),
    //   "updated",
    //   "monday",
    // ]);
    //   pool.close();
    await updateSimproQoute(statusId, pulseName);
  }
  res.status(200).send(req.body);
});
router.post("/monday-zSimpro-update-webhook", async (req, res) => {
  // console.log(JSON.stringify(req.body, 0, 2));
  const pulseName = req.body.event.pulseName;
  console.log("pulseName", pulseName);
  const simproStatusText = req.body.event.value.label.text;
  console.log("simproStatusText", simproStatusText);
  await updatezSimproQoute(simproStatusText, pulseName);

  res.status(200).send(req.body);
});

// Mount the router middleware
app.use(router);
app.use(testingRoutes);

// Start the server and listen for incoming connections
app.listen(port, () => {
  console.log(`Server running at https://localhost:${port}/`);
});
