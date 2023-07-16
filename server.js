const express = require("express");
const axios = require("axios");
const { json } = require("body-parser");

const app = express();
app.use(express.json());

const API_KEY =
  "eyJhbGciOiJIUzI1NiJ9.eyJ0aWQiOjI2ODgyNjIxNiwiYWFpIjoxMSwidWlkIjo0NTcxMDM3NywiaWFkIjoiMjAyMy0wNy0xNFQxMzo0NTo0OC4wMDBaIiwicGVyIjoibWU6d3JpdGUiLCJhY3RpZCI6MTA0MDYzMjQsInJnbiI6InVzZTEifQ.fIT0vpt0y85zWhkPOFBZmJ9cukP_qQrVH9F9V1P5sJg";

// Endpoint for handling the POST request
app.get("/send-data-to-monday", async (req, res) => {
  try {
    const item_name = "first item";
    const item_description = "testing";
    const board_id = 4655960067;
    const group_id = "topics";
    const column_values = {
      text8: "test",
      status0: "Approved",
      status15: "Commercial",
      customer: "customer",
      numbers2: 8,
      text4: "text4",
      text2: "text2",
      numeric: 55,
      text: "text",
      date6: "2022-01-01",
      date7: "2022-01-01",
      date2: "2022-01-01",
      text1: "xxxxScheduled",
      date8: "2022-01-01",
      date77: "2022-01-01",
      email: "hasaanahmed.pk@gmail.com Hasaan Ahmed",
      people: "32986919",
      multiple_person: "32986919",
      connect_boards3: { item_ids: [4655813322] },
      numbers5: 66,
      email3: "hasaanahmed.pk@gmail.com Hasaan Ahmed",
      dup__of_sell_price: 55,
      numbers3: 70,
      numeric6: 70,
      numeric8: 70,
      numeric2: 55,
      numbers31: 44,
      text0: "22",
      dropdown5: "work,play",
    };

    const statusIds = {
      "Job : Purchase Order Raised": 122334223,
    };

    const status = "Job : Purchase Order Raised";
    const id = statusIds[status];

    const str = JSON.stringify(column_values).replaceAll('"', '\\"');
    const query = `
    mutation {
      create_item (
        board_id: ${board_id},
        group_id: "${group_id}",
        item_name: "${item_name}",
        create_labels_if_missing: true,
        column_values: "${str}"
      ) {
        id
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
        console.log(JSON.stringify(r, null, 2));
      });
  } catch (error) {
    console.error("Error creating item:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Start the server
app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
