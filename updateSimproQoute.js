const { getStatusName } = require("./server.js");
require("dotenv").config();

// const app = express();
// app.use(express.json());

const SIMPRO_API_KEY = process.env.SIMPRO_API_KEY;
const apiUrl = "https://lpg.simprosuite.com/api";
const MONDAY_API_KEY = process.env.MONDAY_API_KEY;

const executeSimproAPI = async () => {
  try {
    let r = await fetch(
      `https://lpg.simprosuite.com/api/v1.0/companies/0/setup/statusCodes/projects/?pageSize=250`,
      {
        method: "get",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${SIMPRO_API_KEY}`,
        },
      }
    );

    r = await r.json();
    // console.log("simpro response", r);

    return { success: true, response: r };
  } catch (error) {
    console.log(error.message);
    return { success: false, response: error.message };
  }
  //   return { success: false, response: "an error occured" };
};

const updateQouteAPI = async (quote_id, simproProjectStatusID) => {
  console.log("prams", quote_id, simproProjectStatusID);
  try {
    let r = await fetch(
      `https://lpg.simprosuite.com/api/v1.0/companies/0/quotes/${quote_id}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${SIMPRO_API_KEY}`,
        },
        body: JSON.stringify({
          Status: simproProjectStatusID,
        }),
      }
    );

    console.log("updateQouteAPI", r.status);
    if (r.status == 204) {
      console.log("updated successfully in quote_id", quote_id);
      return { success: true, response: r };
    } else {
      r = await r.json();
      console.log("updateQouteAPI", r);

      return { success: false, response: r };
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
  // console.log("res", res);
  //   return await executeSimproAPI(updatedQuoteData, quoteId);
};

module.exports = { updateSimproQoute };
