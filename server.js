// import express from "express";
// import axios from "axios";
const express = require("express");
// const axios = require("axios");

const app = express();
app.use(express.json());

const API_KEY =
  "eyJhbGciOiJIUzI1NiJ9.eyJ0aWQiOjI2ODgyNjIxNiwiYWFpIjoxMSwidWlkIjo0NTcxMDM3NywiaWFkIjoiMjAyMy0wNy0xNFQxMzo0NTo0OC4wMDBaIiwicGVyIjoibWU6d3JpdGUiLCJhY3RpZCI6MTA0MDYzMjQsInJnbiI6InVzZTEifQ.fIT0vpt0y85zWhkPOFBZmJ9cukP_qQrVH9F9V1P5sJg";
const executeAPI = async (query) => {
  try {
    let r = await fetch("https://api.monday.com/v2", {
      method: "post",
      headers: {
        "Content-Type": "application/json",
        Authorization: API_KEY,
      },
      body: JSON.stringify({
        query: query,
      }),
    });
    r = await r.json();
    return { success: true, response: r };
  } catch (error) {
    return { success: false, response: err.message };
  }
  //   return { success: false, response: "an error occured" };
};

const createItem = async (board_id, group_id, item_name, column_values) => {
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
  return await executeAPI(query);
};
const updateItem = async (board_id, item_id, column_values) => {
  const str = JSON.stringify(column_values).replaceAll('"', '\\"');
  const query = `
  mutation {
    change_multiple_column_values(
      item_id: ${item_id},
      board_id: ${board_id},
      column_values: "${str}"
    ) {
      id
    }
  }
  
      `;
  return await executeAPI(query);
};
const getBoardId = async (board_name) => {
  let board_id;
  const query = `query {
        boards {
          name
          id
        }
      }
        `;
  const response = await executeAPI(query);
  response.response.data.boards.forEach((item) => {
    if (item.name == board_name) {
      board_id = item.id;
    }
  });
  return board_id;
};
const getColumnId = async (board_id, column_name) => {
  let column_id;
  const query = `query {
		boards (ids: ${board_id}){
    			columns {
     				 id
      				title
       			 }       
    		}
        }
          `;
  const response = await executeAPI(query);
  //   console.log(response.response.data.boards[0].columns);
  response.response.data.boards[0].columns.forEach((item) => {
    // console.log(item.title);
    if (item.title == column_name) {
      column_id = item.id;
    }
  });
  return column_id;
};
const getColumnType = async (board_id, column_name) => {
  let column_type;
  const query = `query {
          boards (ids: ${board_id}){
                  columns {
                        type
                        title
                      }       
              }
          }
            `;
  const response = await executeAPI(query);
  //   console.log(response.response.data.boards[0].columns);
  response.response.data.boards[0].columns.forEach((item) => {
    // console.log(item.title);
    if (item.title == column_name) {
      column_type = item.type;
    }
  });
  return column_type;
};
const getItemId = async (board_id, column_id, column_value) => {
  let item_id;
  const query = `query {
        items_by_column_values (board_id: ${board_id}, column_id: "${column_id}", column_value: "${column_value}") {
            id
            name
        }
}
              `;
  const response = await executeAPI(query);
  item_id = response.response.data.items_by_column_values[0].id;
  return item_id;
};
const updateSingleValue = async (
  item_id,
  board_id,
  column_id,
  value,
  column_type
) => {
  let query;
  if (column_type == "board-relation") {
    query = `mutation {
        change_multiple_column_values(item_id:${item_id}, board_id:${board_id}, column_values: "{\\"${column_id}\\" : {\\"item_ids\\" : [${value}]}}") {
          id
        }
      }`;
  } else {
    query = `mutation {
        change_simple_column_value (item_id:${item_id}, board_id:${board_id}, column_id:${column_id}, value: ${value}) {
          id
        }
      }
                `;
  }

  //   console.log(query);
};
// Endpoint for handling the POST request
app.get("/send-data-to-monday", async (req, res) => {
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
    let item_id = 4855467928;
    response = await updateItem(board_id, item_id, column_values);
    console.log(response.response.data);
    res.status(200).json(response);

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
    let column_value = "first item 3";
    item_id = await getItemId(board_id, "name", column_value);
    console.log("item id: ", item_id);

    // simproStatusBoardId = await getBoardId("Simpro status");
    // console.log("simproStatusBoardID", simproStatusBoardId);
    // let status_name = "Quote : SV - Not Required";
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

// Start the server
app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
module.exports = {
  createItem, // Export the createItem function
  updateItem,
  getItemId,
};
