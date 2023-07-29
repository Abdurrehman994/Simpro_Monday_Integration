// import express from "express";
// import axios from "axios";
// const express = require("express");
// const axios = require("axios");
require("dotenv").config();

// const app = express();
// app.use(express.json());

const SIMPRO_API_KEY = process.env.SIMPRO_API_KEY;
const apiUrl = "https://lpg.simprosuite.com/api";
const MONDAY_API_KEY = process.env.MONDAY_API_KEY;

const executeSimproAPI = async (updatedQuoteData, quoteId) => {
  try {
    let r = await fetch(
      `https://lpg.simprosuite.com/api/v1.0/companies/0/quotes${quoteId}`,
      {
        method: "put",
        headers: {
          "Content-Type": "application/json",
          Authorization: SIMPRO_API_KEY,
        },
        body: JSON.stringify(updatedQuoteData),
      }
    );
    r = await r.json();
    return { success: true, response: r };
  } catch (error) {
    return { success: false, response: err.message };
  }
  //   return { success: false, response: "an error occured" };
};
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
    return { success: false, response: err.message };
  }
  //   return { success: false, response: "an error occured" };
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

const updateSimproQoute = async (updatedQuoteData, quoteId) => {
  return await executeSimproAPI(updatedQuoteData, quoteId);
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
  console.log("response.response.data", query);
  item_id = response.response.data.items_by_column_values[0].id;
  return item_id;
};

module.exports = { updateSimproQoute };
