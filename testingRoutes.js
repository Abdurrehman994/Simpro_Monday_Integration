const express = require("express");
var router = express.Router();
const {
  getColumnId,
  getColumnType,
  updateItem,
  getBoardId,
  getItemId,
} = require("./server.js");
const { updateSimproQoute } = require("./updateSimproQoute.js");

const SIMPRO_API_KEY = process.env.SIMPRO_API_KEY;
const MONDAY_API_KEY = process.env.MONDAY_API_KEY;

// Endpoint for handling the POST request
router.get("/send-data-to-monday", async (req, res) => {
  try {
    const item_name = "first item";
    const board_id = 4655960067;
    const group_id = "topics";
    const board_name = "Quotes";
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

    // create item
    // response = await createItem(board_id, group_id, item_name, column_values);
    // console.log(response.response.data);
    // res.status(200).json(response);
    // updating item
    // let item_id = 4855467928;
    // response = await updateItem(board_id, item_id, column_values);
    // // console.log(response.response.data);
    // res.status(200).json(response);

    // let boardid;
    //getting board_id
    // boardid = await getBoardId(board_name);
    // console.log("board_id:", boardid);
    // //getting column_id
    // let column_name = "Simpro status";
    // let column_id;
    // column_id = await getColumnId(board_id, column_name);
    // console.log("column_id:", column_id);
    // //getting column_type
    // let column_type;
    // column_type = await getColumnType(board_id, column_name);
    // console.log("column_type:", column_type);
    // //getting item_id
    // let item_id;
    // let column_value = "first item 3";
    // item_id = await getItemId(board_id, "name", column_value);
    // console.log("item id: ", item_id);
    // get monday item data

    // const simproStatusBoardId = await getBoardId("Simpro Status");
    // console.log("simproStatusBoardID", simproStatusBoardId);
    // let status_name = "Quote : SV - 2hr Window";
    // let statusId = await getItemId(simproStatusBoardId, "name", status_name);
    // console.log("Simpro status id:", statusId);
    // updating singlevalue
    // let value = "test4";
    // let value = [4542791737, 4655813322, 4542791945];
    // updateSingleValue(item_id, board_id, column_id, value, column_type);
    // console.log("updated");
    // updateSingleValue(
    //   item_id,
    //   board_id,
    //   "connect_boards3",
    //   value,
    //   "board-relation"
    // );
  } catch (error) {
    console.error("Error creating item:", error.message);
    // res.status(500).json({ success: false, message: error.message });
  }
});

router.get("/get-Statusdata-from-monday", async (req, res) => {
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
        Authorization: MONDAY_API_KEY,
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

router.get("/send-data-to-simpro", async (req, res) => {
  try {
    // let itemId = 4863217363;
    // response = await getItemDetails(itemId);
    // res.status(200).json(response);
    // // console.log("item_details: ", response);
    // const board_id = 4655960067;
    // let status_name = "Quote : SV - Not Required";
    // let statusId = await getItemId(board_id, "connect_boards3", status_name);
    // console.log("Simpro status id:", statusId);
    // Define the updated quote data
    const quoteId = 13077;
    const updatedQuoteData = {
      Name: "updated Name",
      Status: 4542791737,
    };
    response = await updateSimproQoute(updatedQuoteData, quoteId);
  } catch (error) {
    console.error("Error in creating qoute:", error.message);
    // res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
