const { getStatusName } = require("./server.js");
require("dotenv").config();
const axios = require("axios");
const db = require("./db");

// const app = express();
// app.use(express.json());

const SIMPRO_API_KEY = process.env.SIMPRO_API_KEY;
const apiUrl = "https://lpg.simprosuite.com/api";
const MONDAY_API_KEY = process.env.MONDAY_API_KEY;

const executeSimproAPI = async () => {
  try {
    const response = await axios.get(
      "https://lpg.simprosuite.com/api/v1.0/companies/0/setup/statusCodes/projects/?pageSize=250",
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${SIMPRO_API_KEY}`,
        },
      }
    );

    return { success: true, response: response.data };
  } catch (error) {
    console.log(error.message);
    return { success: false, response: error.message };
  }
  //   return { success: false, response: "an error occured" };
};

const updateQouteAPI = async (quote_id, simproProjectStatusID) => {
  console.log("prams", quote_id, simproProjectStatusID);
  try {
    const response = await axios.patch(
      `https://lpg.simprosuite.com/api/v1.0/companies/0/quotes/${quote_id}`,
      {
        Status: simproProjectStatusID,
      },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${SIMPRO_API_KEY}`,
        },
      }
    );

    console.log("updateQuoteAPI", response.status);

    if (response.status === 204) {
      console.log("Updated successfully in quote_id", quote_id);
      return { success: true, response: response.data };
    } else {
      console.log("updateQuoteAPI", response.data);
      return { success: false, response: response.data };
    }
  } catch (error) {
    console.log(error.message);
    return { success: false, response: error.message };
  }
  //   return { success: false, response: "an error occured" };
};

const updateSimproQoute = async (stausId, quoteId) => {
  const statusName = await getStatusName(stausId);
  console.log("statusName", statusName);
  const statusData = await executeSimproAPI();
  console.log("statusData", statusData);

  const foundStatus = statusData.response.find(
    (status) => status.Name === statusName
  );
  const simproProjectStatusID = foundStatus ? foundStatus.ID : null;
  console.log("ID", simproProjectStatusID);
  const res = await updateQouteAPI(quoteId, simproProjectStatusID);
  const updateQuery =
    "UPDATE webhook_calls SET success = 1 WHERE quote_id = ?;";
  const params = [quoteId];
  db.executeQuery(updateQuery, params)
    .then(([rows, fields]) => {
      // Handle query results
      // console.log("rows", rows);
    })
    .catch((err) => {
      // Handle errors
      console.log(err.message);
    });
  // console.log("res", res);
  //   return await executeSimproAPI(updatedQuoteData, quoteId);
};
const updatezSimproQoute = async (statusName, quoteId) => {
  const statusData = await executeSimproAPI();
  console.log("statusData", statusData);

  const foundStatus = statusData.response.find(
    (status) => status.Name === statusName
  );
  const simproProjectStatusID = foundStatus ? foundStatus.ID : null;
  console.log("ID", simproProjectStatusID);
  const res = await updateQouteAPI(quoteId, simproProjectStatusID);
  const updateQuery =
    "UPDATE webhook_calls SET success = 1 WHERE quote_id = ?;";
  const params = [quoteId];
  db.executeQuery(updateQuery, params)
    .then(([rows, fields]) => {
      // Handle query results
      // console.log("rows", rows);
    })
    .catch((err) => {
      // Handle errors
      console.log(err.message);
    });
  // console.log("res", res);
  //   return await executeSimproAPI(updatedQuoteData, quoteId);
};

module.exports = { updateSimproQoute, updatezSimproQoute };
