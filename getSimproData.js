require("dotenv").config();

const axios = require("axios");
// otherFile.js

const { createItem, updateItem, getItemId } = require("./server.js"); // Import the createItem function from mondayAPI.js

// Now you can use the createItem function here

const SIMPRO_API_KEY = process.env.SIMPRO_API_KEY;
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

const simproApiDetails = async (data) => {
  const response = await axios.get(`${apiUrl}/v1.0/companies/0/${data}`, {
    headers: {
      Authorization: `Bearer ${SIMPRO_API_KEY}`,
      "Content-Type": "application/json",
    },
  });
  return response;
};
const getSimproStatusId = async (board_id, column_id, column_value) => {
  let SimproStatusId;
  const query = `query {
        items_by_column_values (board_id: ${board_id}, column_id: "${column_id}", column_value: "${column_value}") {
            id
            name
        }
}
              `;
  const response = await executeAPI(query);
  SimproStatusId = response.response.data.items_by_column_values[0].id;
  return SimproStatusId;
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
  return SalespersonId;
};

const getSiteDetails = async (siteId) => {
  try {
    const data = `sites/${siteId}`;
    const response = await simproApiDetails(data);
    const numericValue = parseInt(
      response.data.PrimaryContact.CellPhone.replace(/\D/g, ""),
      10
    );
    // Save the site data into an object
    const siteData = {
      siteName: response.data.Name,
      siteAddress: response.data.Address.Address.replace(/\r\n/g, " "),
      siteContactEmail: response.data.PrimaryContact.Email,
      sitePhone: isNaN(numericValue) ? null : numericValue,
    };

    // Return the object containing site data
    return siteData;
  } catch (error) {
    console.error("Error in sites:", error);
  }
};

const getCustomerData = (response) => {
  const customerData = {
    customerGroup: response.data.Profile.CustomerGroup?.Name?.trim() || "",
    customerEmail: response.data.Email,
    customerPhone: response.data.Phone.replace(/\D/g, ""),
  };

  // Return the object containing site data
  return customerData;
};

const getCustomerDetails = async (customer_id) => {
  try {
    let response;
    let data = `customers/individuals/${customer_id}`;
    response = await simproApiDetails(data);
    return getCustomerData(response);
  } catch (error) {
    try {
      data = `customers/companies/${customer_id}`;
      response = await simproApiDetails(data);
      return getCustomerData(response);
    } catch (error) {
      console.log("error:", error.message);
    }
  }
};

const getTimelinesDetails = async (quote_id) => {
  try {
    const data = `quotes/${quote_id}/timelines/?columns=Type,Date`;
    const response = await simproApiDetails(data);

    let scheduleDates = response.data
      .filter((item) => item.Type === "Schedule")
      .map((item) => item.Date);
    scheduleDates = scheduleDates.map((s) => s.split("T")[0]);
    var earliestDate = null;
    var latestDate = null;
    if (scheduleDates.length === 1) {
      latestDate = scheduleDates[0];
    } else if (scheduleDates.length > 1) {
      earliestDate = scheduleDates.reduce((min, current) =>
        current < min ? current : min
      );
      latestDate = scheduleDates.reduce((max, current) =>
        current > max ? current : max
      );
    }

    // Create the result object
    const scheduleDatesData = {
      earliestDate,
      latestDate,
    };
    console.log("dates data: ", scheduleDates);
    console.log("dates", scheduleDatesData);

    // Return the object containing scheduleDates and scheduleDateRange
    return scheduleDatesData;
  } catch (error) {
    console.error("Error in sites:", error);
  }
};

// Example: Retrieving quotes
const getQuotes = async (quote_id) => {
  try {
    const data = `quotes/${quote_id}`;
    const response = await simproApiDetails(data);

    let siteContact;
    if (response.data.SiteContact !== null) {
      siteContact =
        response.data.SiteContact.GivenName +
        " " +
        response.data.SiteContact.FamilyName;
    } else {
      siteContact = "";
    }
    // console.log("siteContact", siteContact);

    let customerContact;

    if (response.data.CustomerContact !== null) {
      customerContact =
        response.data.CustomerContact.GivenName +
        " " +
        response.data.CustomerContact.FamilyName;
    } else if (response.data.Customer.GivenName) {
      customerContact =
        response.data.Customer.GivenName +
        " " +
        response.data.Customer.FamilyName;
    } else {
      customerContact = response.data.Customer.CompanyName;
    }

    var SiteDetailsData = await getSiteDetails(response.data.Site.ID);
    var TimelineDetailsData = await getTimelinesDetails(quote_id);
    var CustomerDetailsData = await getCustomerDetails(
      response.data.Customer.ID
    );

    const tags = response.data.Tags.map((t) => t["Name"]).join(",");

    // console.log("Customer Contact:", customerContact.trim());

    const quoteData = {
      Name: response.data.Name,
      Stage: response.data.Stage,
      Status: response.data.Status.Name,
      SiteData: SiteDetailsData,
      siteContact: siteContact,
      ScheduleDatesData: TimelineDetailsData,
      customerData: CustomerDetailsData,
      customerContact: customerContact,
      Tags: tags,
      ProjectManager: response.data.ProjectManager?.Name ?? "",
      Salesperson: response.data.Salesperson?.Name ?? "",
      CreatedDate: response.data.DateIssued,
      ApprovedDate: response.data.DateApproved,
      DueDate: response.data.DueDate,
      SellPrice: response.data.Total.IncTax,
      EstCostPrice:
        response.data.Totals.MaterialsCost.Estimate +
        response.data.Totals.ResourcesCost.Total.Estimate,
      EstGrossMargin: response.data.Totals.GrossMargin.Estimate,
      EstGrossProfit: response.data.Totals.GrossProfitLoss.Estimate,
      EstNetMargin: response.data.Totals.NettMargin.Estimate,
      EstNetProfit: response.data.Totals.NettProfitLoss.Estimate,
      EstHours: response.data.Totals.ResourcesCost.LaborHours.Estimate,
      OrderNo: response.data.OrderNo,
    };

    return quoteData;
  } catch (error) {
    console.error("Error:", error);
  }
};

// Call the function to get quotes
// Call the getQuotes function using .then() method
// async function createQuoteFunction(Quote_id) {
//   try {
//     const quote_id = Quote_id;
//     const quoteData = await getQuotes(quote_id);
//     // Now you can use the quoteData object here or perform further operations with it
//     console.log("Complete Quote Data:", quoteData);
//     //getting
//     const item_name = `${quote_id}`;
//     const board_id = 4655960067;
//     const simproStatusBoardId = 4542767288;
//     const group_id = "topics";
//     const board_name = "Quotes";

//     var SalespersonId = null;
//     if (quoteData.Salesperson) {
//       SalespersonId = await getSalesPersonId(quoteData.Salesperson);
//       SalespersonId = SalespersonId?.toString() ?? null;
//       console.log("SalespersonIdnew", SalespersonId);
//     }
//     var ProjectManagerId = null;
//     if (quoteData.ProjectManager) {
//       ProjectManagerId = await getProjectManagerId(quoteData.ProjectManager);
//       ProjectManagerId = ProjectManagerId?.toString() ?? null;
//       console.log("ProjectManagerIdnew", ProjectManagerId);
//     }
//     const itemId = await getSimproStatusId(
//       simproStatusBoardId,
//       "name",
//       quoteData.Status
//     );

//     const column_values = {
//       text8: quoteData.Name,
//       status0: quoteData.Stage,
//       status15: quoteData.customerData.customerGroup,
//       customer: quoteData.customerContact,
//       numbers2: quoteData.customerData.customerPhone,
//       text4: quoteData.SiteData.siteAddress.replace(/\r\n/g, " "),
//       text2: quoteData.siteContact,
//       numeric: quoteData.SiteData.sitePhone,
//       text: quoteData.SiteData.siteName,
//       date6: quoteData.CreatedDate,
//       date7: quoteData.ApprovedDate,
//       date2: quoteData.DueDate,
//       date8: quoteData.ScheduleDatesData.earliestDate,
//       date77: quoteData.ScheduleDatesData.latestDate,
//       email: quoteData.customerData.customerEmail
//         ? quoteData.customerData.customerEmail + " " + quoteData.customerContact
//         : "",
//       people: ProjectManagerId,
//       multiple_person: SalespersonId,
//       connect_boards3: {
//         item_ids: [parseInt(itemId)],
//       },
//       numbers5: quoteData.SellPrice,
//       email3: quoteData.SiteData.siteContactEmail
//         ? quoteData.SiteData.siteContactEmail + " " + quoteData.siteContact
//         : "",
//       dup__of_sell_price: quoteData.EstCostPrice,
//       numbers3: quoteData.EstGrossMargin,
//       numeric6: quoteData.EstGrossProfit,
//       numeric8: quoteData.EstNetMargin,
//       numeric2: quoteData.EstNetProfit,
//       numbers31: quoteData.EstHours,
//       text0: quoteData.OrderNo,
//       dropdown5: quoteData.Tags.length > 0 ? quoteData.Tags : null,
//     };

//     console.log(column_values);
//     let createItemresponse = await createItem(
//       board_id,
//       group_id,
//       item_name,
//       column_values
//     );
//     console.log("createItemresponse", createItemresponse);
//   } catch (error) {
//     console.log(error.message);
//   }
// }

async function updateQuoteFunction(Quote_id) {
  try {
    const quote_id = Quote_id;
    const quoteData = await getQuotes(quote_id);
    // Now you can use the quoteData object here or perform further operations with it
    console.log("Complete Quote Data:", quoteData);
    //getting
    const item_name = `${quote_id}`;
    const board_id = 4655960067;

    const Itemid = await getItemId(board_id, "name", quote_id);
    console.log("Itemid", Itemid);
    const item_id = Itemid;
    // const item_id = 4856453107;
    const simproStatusBoardId = 4542767288;
    const group_id = "topics";
    const board_name = "Quotes";

    var SalespersonId = null;
    if (quoteData.Salesperson) {
      SalespersonId = await getSalesPersonId(quoteData.Salesperson);
      SalespersonId = SalespersonId?.toString() ?? null;
      console.log("SalespersonIdnew", SalespersonId);
    }
    var ProjectManagerId = null;
    if (quoteData.ProjectManager) {
      ProjectManagerId = await getProjectManagerId(quoteData.ProjectManager);
      ProjectManagerId = ProjectManagerId?.toString() ?? null;
      console.log("ProjectManagerIdnew", ProjectManagerId);
    }
    const itemId = await getSimproStatusId(
      simproStatusBoardId,
      "name",
      quoteData.Status
    );

    const column_values = {
      text8: quoteData.Name,
      status0: quoteData.Stage,
      status15: quoteData.customerData.customerGroup,
      customer: quoteData.customerContact,
      numbers2: quoteData.customerData.customerPhone,
      text4: quoteData.SiteData.siteAddress,
      text2: quoteData.siteContact,
      numeric: quoteData.SiteData.sitePhone,
      text: quoteData.SiteData.siteName,
      date6: quoteData.CreatedDate,
      date7: quoteData.ApprovedDate,
      date2: quoteData.DueDate,
      date8: quoteData.ScheduleDatesData.earliestDate,
      date77: quoteData.ScheduleDatesData.latestDate,
      email: quoteData.customerData.customerEmail
        ? quoteData.customerData.customerEmail + " " + quoteData.customerContact
        : "",
      people: ProjectManagerId,
      multiple_person: SalespersonId,
      connect_boards3: {
        item_ids: [parseInt(itemId)],
      },
      numbers5: quoteData.SellPrice,
      email3: quoteData.SiteData.siteContactEmail
        ? quoteData.SiteData.siteContactEmail + " " + quoteData.siteContact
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

    console.log(column_values);
    if (item_id) {
      let updateItemresponse = await updateItem(
        board_id,
        item_id,
        column_values
      );
      console.log("updateItemresponse", updateItemresponse);
    } else {
      console.log("item_id is null, updateItem will not be called.");
    }
  } catch (error) {
    console.log(error.message);
  }
}

// Call the async function
module.exports = {
  // createQuoteFunction, // Export the createItem function
  // updateQuoteFunction,
  getQuotes,
};
// quoteFunction();
