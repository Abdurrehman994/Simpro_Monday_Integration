const { getQuotes } = require("./getSimproData.js");
const MONDAY_API_KEY = process.env.MONDAY_API_KEY;
const axios = require("axios");
const db = require("./db");

async function executeAPI(query) {
  try {
    const response = await axios.post(
      "https://api.monday.com/v2",
      {
        query: query,
      },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: MONDAY_API_KEY,
        },
      }
    );

    return { success: true, response: response.data };
  } catch (error) {
    return { success: false, response: error.message };
  }
  //   return { success: false, response: "an error occured" };
}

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

const getSalesPersonId = async (salesPersonName) => {
  let SalespersonId;
  const query = `query {
      teams {
        users(name:"${salesPersonName}") {
          name
          id
        }
      }
  }
                `;
  const response = await executeAPI(query);
  response.response.data?.teams?.some((team) => {
    const user = team.users.find((user) => user.name === salesPersonName);
    if (user) {
      SalespersonId = user.id;
      return true; // Stop looping once the user is found
    }
  });
  // console.log("SalespersonId", response.response.data);
  return SalespersonId;
};

const getProjectManagerId = async (projectManagerName) => {
  let projectManagerId;
  const query = `query {
      teams {
        users(name:"${projectManagerName}") {
          name
          id
        }
      }
  }
                `;
  const response = await executeAPI(query);
  response.response.data?.teams?.some((team) => {
    const user = team.users.find((user) => user.name === projectManagerName);
    if (user) {
      projectManagerId = user.id;
      return true; // Stop looping once the user is found
    }
  });
  return projectManagerId;
};
const getSimproStatusId = async (board_id, column_id, column_value) => {
  let SimproStatusId;
  const query = `query {
          items_by_column_values(board_id: ${board_id}, column_id: "${column_id}", column_value: "${column_value}")
           {
              id
              name
          }
  }
                `;
  const response = await executeAPI(query);
  console.log("getSimproStatusId query:", query);
  console.log(JSON.stringify(response));
  SimproStatusId = response.response.data.items_by_column_values[0].id;
  return SimproStatusId;
};
async function createQuoteFunction(Quote_id) {
  try {
    const quote_id = Quote_id;
    const quoteData = await getQuotes(quote_id);
    // Now you can use the quoteData object here or perform further operations with it
    console.log("Complete Quote Data:", quoteData);
    //getting
    const item_name = `${quote_id}`;
    const board_id = 4655960067;
    const simproStatusBoardId = 4542767288;
    const group_id = "topics";
    const board_name = "Quotes";

    var SalespersonId = null;
    if (quoteData.Salesperson) {
      SalespersonId = await getSalesPersonId(quoteData.Salesperson);
      SalespersonId = SalespersonId?.toString() ?? null;
      // console.log("Salesperson", quoteData.Salesperson);
      console.log("SalespersonIdnew", SalespersonId);
    }
    var ProjectManagerId = null;
    if (quoteData.ProjectManager) {
      ProjectManagerId = await getProjectManagerId(quoteData.ProjectManager);
      ProjectManagerId = ProjectManagerId?.toString() ?? null;
      console.log("ProjectManagerIdnew", ProjectManagerId);
    }
    console.log("getSimproStatusId input arguments :");
    console.log("simproStatusBoardId", simproStatusBoardId);
    console.log("quoteData.Status", quoteData.Status);
    const simproStatusId = await getSimproStatusId(
      simproStatusBoardId,
      "name",
      quoteData.Status
    );
    console.log("simproStatusId", simproStatusId);
    if (quoteData.Stage === "InProgress") {
      // Update the quoteData.Stage to "In-Progress"
      quoteData.Stage = "In-Progess";
    }

    const column_values = {
      text8: quoteData.Name,
      status0: quoteData.Stage,
      status15: quoteData.customerData.customerGroup,
      customer: quoteData.customerContact,
      customer_phone: quoteData.customerData.customerPhone,
      text4: quoteData.SiteData.siteAddress.replace(/\r\n/g, " "),
      text2: quoteData.siteContact,
      numeric: quoteData.SiteData.sitePhone,
      text: quoteData.SiteData.siteName,
      date6: quoteData.CreatedDate,
      date7: quoteData.ApprovedDate,
      date2: quoteData.DueDate,
      date8: quoteData.ScheduleDatesData.earliestDate,
      date77: quoteData.ScheduleDatesData.latestDate,
      email: quoteData.customerData.customerEmail
        ? quoteData.customerData.customerEmail +
          " " +
          quoteData.customerData.customerEmail
        : "",
      people: ProjectManagerId,
      multiple_person: SalespersonId,
      connect_boards3: {
        item_ids: [parseInt(simproStatusId)],
      },
      status17: quoteData.Status,
      numbers5: quoteData.SellPrice,
      email3: quoteData.SiteData.siteContactEmail
        ? quoteData.SiteData.siteContactEmail +
          " " +
          quoteData.SiteData.siteContactEmail
        : "",
      dup__of_sell_price: quoteData.EstCostPrice,
      numbers3: quoteData.EstGrossMargin,
      numeric6: quoteData.EstGrossProfit,
      numeric8: quoteData.EstNetMargin,
      numeric2: quoteData.EstNetProfit,
      numbers31: quoteData.EstHours,
      text0: quoteData.OrderNo,
      dropdown5: quoteData.Tags.length > 0 ? quoteData.Tags : null,
    };

    console.log("createItem input arguments :");
    console.log("board_id", board_id);
    console.log("group_id", group_id);
    console.log("item_name", item_name);
    let createItemresponse = await createItem(
      board_id,
      group_id,
      item_name,
      column_values
    );
    const updateQuery =
      "UPDATE webhook_calls SET success = 1 WHERE quote_id = ?";
    const params = [quote_id];
    db.executeQuery(updateQuery, params)
      .then(([rows, fields]) => {
        // Handle query results
        // console.log("rows", rows);
      })
      .catch((err) => {
        // Handle errors
        console.log(err.message);
      });
    // const connection = await getConnection();
    // connection.query(updateQuery, [quote_id]);
    // connection.close();
    console.log("createItemresponse", createItemresponse);
    return createItemresponse;
  } catch (error) {
    console.log(error.message);
  }
}
// Call the async function
module.exports = {
  createQuoteFunction, // Export the createItem function
  executeAPI,
};
