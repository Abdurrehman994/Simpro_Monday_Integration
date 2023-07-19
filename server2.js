const express = require("express");
const axios = require("axios");
const { json } = require("body-parser");

const app = express();
app.use(express.json());

const API_KEY =
  "eyJhbGciOiJIUzI1NiJ9.eyJ0aWQiOjI2ODgyNjIxNiwiYWFpIjoxMSwidWlkIjo0NTcxMDM3NywiaWFkIjoiMjAyMy0wNy0xNFQxMzo0NTo0OC4wMDBaIiwicGVyIjoibWU6d3JpdGUiLCJhY3RpZCI6MTA0MDYzMjQsInJnbiI6InVzZTEifQ.fIT0vpt0y85zWhkPOFBZmJ9cukP_qQrVH9F9V1P5sJg";

// Endpoint for handling the POST request
app.get("/get-Statusdata-from-monday", async (req, res) => {
  try {
    const board_id = 4542767288;
    const statusIds = {};

    const status = "Job : Purchase Order Raised";
    const id = statusIds[status];
    const query = `
    query {
        boards(ids: ${board_id}) 
            {
          items {
            id
            name
              }       
          }
      }
      `;

    // Create an item in monday.com using GraphQL

    fetch("https://api.monday.com/v2", {
      method: "post",
      headers: {
        "Content-Type": "application/json",
        Authorization: API_KEY,
      },
      body: JSON.stringify({
        query: query,
      }),
    })
      .then((r) => r.json())
      .then((r) => {
        res
          .status(200)
          .json({ success: true, response: JSON.stringify(r, null, 2) });

        // console.log(JSON.stringify(r.data.boards));
        r.data.boards.forEach((obj) => {
          obj.items.forEach((item) => {
            statusIds[item.name] = item.id;
          });
        });
        console.log(statusIds);
        // console.log(JSON.stringify(r.data.boards, null, 2));
      });
  } catch (error) {
    console.error("Error fetching data:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Start the server
app.listen(4000, () => {
  console.log("Server is running on port 4000");
});
