require("dotenv").config();
const db = require("./db");

const axios = require("axios");
// otherFile.js
const { JSDOM } = require("jsdom");

// Now you can use the createItem function here

const SIMPRO_API_KEY = process.env.SIMPRO_API_KEY;
const apiUrl = "https://lpg.simprosuite.com/api";
const MONDAY_API_KEY = process.env.MONDAY_API_KEY;

const simproApiDetails = async (data, quote_id = null) => {
  const url = `${apiUrl}/v1.0/companies/0/${data}`;
  try {
    const response = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${SIMPRO_API_KEY}`,
        "Content-Type": "application/json",
      },
    });
    const insertQuery = `
  INSERT INTO api_responses (quote_id,api_endpoint,response,monday_item_id, status_code, platform)
  VALUES (?, ?, ?, ?, ?, ?);
`;
    const params = [
      quote_id,
      url,
      JSON.stringify(response.data),
      null,
      response.status,
      "simpro",
    ];
    // console.log("params", params);
    db.executeQuery(insertQuery, params)
      .then(([rows, fields]) => {
        // Handle query results
        // console.log("rows", rows);
      })
      .catch((err) => {
        // Handle errors
        console.log(err.message);
      });
    // const pool = await getConnection();
    // await pool.query(insertQuery, [
    //   quote_id,
    //   url,
    //   JSON.stringify(response.data),
    //   null,
    //   response.status,
    //   "simpro",
    // ]);
    // pool.close();
    return response;
  } catch (error) {
    const insertQuery = `
  INSERT INTO api_responses (quote_id,api_endpoint,response,monday_item_id, status_code, platform)
  VALUES (?, ?, ?, ?, ?, ?);
`;
    const params = [
      quote_id,
      url,
      JSON.stringify(error.response?.data ?? error.message),
      null,
      error.response?.status ?? -1,
      "simpro",
    ];
    // console.log("params", params);
    db.executeQuery(insertQuery, params)
      .then(([rows, fields]) => {
        // Handle query results
        console.log("rows", rows);
      })
      .catch((err) => {
        // Handle errors
        console.log(err.message);
      });
    // const pool = await getConnection();
    // await pool.query(insertQuery, [
    //   quote_id,
    //   url,
    //   JSON.stringify(error.response?.data ?? error.message),
    //   null,
    //   error.response?.status ?? -1,
    //   "simpro",
    // ]);
    // pool.close();
    return null;
  }
};

const getSiteDetails = async (siteId) => {
  try {
    const data = `sites/${siteId}`;
    const response = await simproApiDetails(data);
    // const numericValue = parseInt(
    //   response.data.PrimaryContact.CellPhone.replace(/\D/g, ""),
    //   10
    // );
    // Save the site data into an object
    const siteData = {
      siteName: response.data.Name,
      siteAddress: response.data.Address.Address.replace(/\r\n/g, " "),
      siteContactEmail: response.data.PrimaryContact.Email,
      // sitePhone: isNaN(numericValue) ? null : numericValue,
      sitePhone: response.data.PrimaryContact.CellPhone.replace(/\D/g, ""),
    };

    // Return the object containing site data
    return siteData;
  } catch (error) {
    console.error("Error in sites:", error.message);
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
    // console.log("dates data: ", scheduleDates);
    // console.log("dates", scheduleDatesData);

    // Return the object containing scheduleDates and scheduleDateRange
    return scheduleDatesData;
  } catch (error) {
    console.error("Error in sites:", error.message);
  }
};

// Example: Retrieving quote for a specific qoute_id
const getQuotes = async (quote_id) => {
  try {
    const data = `quotes/${quote_id}`;
    const response = await simproApiDetails(data, quote_id);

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

    if (response.data.Status.Name) {
      quoteData.Status = response.data.Status.Name.trimEnd();
    }

    return quoteData;
  } catch (error) {
    console.error("Error:", error.message);
  }
};

//getting Timelines
const getQuoteTimelines = async (quote_id) => {
  try {
    const data = `quotes/${quote_id}/timelines/`;
    let response = await simproApiDetails(data);

    // console.log("response", response.data);
    const messagesArray = [];

    // console.log("Customer Contact:", customerContact.trim());
    for (const item of response.data) {
      const { Message } = item;
      // Create a virtual DOM using JSDOM
      const dom = new JSDOM(Message);

      // Get the document element from the virtual DOM
      const documentElement = dom.window.document.documentElement;

      // Extract the text content from the document element
      const plainText = documentElement.textContent;
      messagesArray.push(plainText);
    }

    // console.log("messagesArray", messagesArray);
    return messagesArray;
  } catch (error) {
    console.error("Error:", error.message);
  }
};

//getting all qoutes
const getAllQuotes = async () => {
  try {
    const data = `quotes/?pageSize=250&page=3`;
    // const data = `quotes/?pageSize=250&page=1`;
    let response = await simproApiDetails(data);
    // console.log("response", response.data);
    const qoutesIDs = response.data.map((object) => object.ID);
    // console.log("idArray", qoutesIDs);
    return qoutesIDs;
  } catch (error) {
    console.error("Error:", error.message);
  }
};

// Call the async function
module.exports = {
  // createQuoteFunction,
  getQuoteTimelines,
  getQuotes,
  getAllQuotes,
};
// quoteFunction();
