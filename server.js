// import express from "express";
// import axios from "axios";
const express = require("express");
// const axios = require("axios");
require("dotenv").config();

const app = express();
app.use(express.json());

const apiKey = process.env.SIMPRO_API_KEY;
const apiUrl = "https://lpg.simprosuite.com/api";
const MONDAY_API_KEY = process.env.MONDAY_API_KEY;

const executeAPI = async (query) => {
  try {
    let r = await fetch("https://api.monday.com/v2", {
      method: "post",
      headers: {
        "Content-Type": "application/json",
        Authorization: MONDAY_API_KEY,
      },
      body: JSON.stringify({
        query: query,
      }),
    });
    r = await r.json();
    return { success: true, response: r };
  } catch (error) {
    return { success: false, response: error.message };
  }
  //   return { success: false, response: "an error occured" };
};

const createUpdate = async (item_id, messagesData) => {
  async function executeGraphQLMutation(item, index) {
    const query = `
  mutation {
    m${index}: create_update(item_id: ${item_id}, body: "${item}")  {
      id
    }
  }
      `;
    return await executeAPI(query);
  }
  for (let i = 0; i < messagesData.length; i++) {
    const item = messagesData[i];
    const response = await executeGraphQLMutation(item, i + 1);

    console.log(`Mutation ${i + 1} executed. Response:`, response);
  }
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
const getStatusName = async (status_id) => {
  const query = `query {
      items (ids: [${status_id}]) {
        id
        name
      }
    }
                `;
  const response = await executeAPI(query);
  const statusName = response.response.data.items[0].name;
  console.log("statusName", statusName);
  return statusName;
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
  console.log("getItemId query:", query);
  const response = await executeAPI(query);
  console.log("getItemId response: ", JSON.stringify(response.response.data));
  item_id = response.response.data.items_by_column_values[0].id;
  return item_id;
};
const getItemDetails = async (item_id) => {
  const query = `query {
    items (ids: [${item_id}]) {
      name
      column_values { 
        id
        value
      }
    }
  }
              `;
  const response = await executeAPI(query);
  const itemResponse = response.response.data.items[0];
  return itemResponse;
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

module.exports = {
  createItem, // Export the createItem function
  updateItem,
  getItemId,
  getColumnId,
  getColumnType,
  getBoardId,
  getStatusName,
  createUpdate,
};
