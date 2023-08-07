const { getAllQuotes } = require("./getSimproData.js");
const { createQuoteFunction } = require("./createQouteinMonday.js");

const MONDAY_API_KEY = process.env.MONDAY_API_KEY;

async function sendAllQuoteFunction() {
  try {
    const allQoutesIDs = await getAllQuotes();
    // Now you can use the quoteData object here or perform further operations with it
    console.log("All Quotes  IDs Data:", allQoutesIDs);
    console.log("All Quotes  IDs Data:", allQoutesIDs.length);
    // Function to call createQuoteFunction with a delay
    function callCreateQuoteFunctionWithDelay(quoteID, delay) {
      setTimeout(async () => {
        // console.log("creating qoute ", quoteID);
        const response = await createQuoteFunction(quoteID);
        console.log(" qouteId", quoteID);
      }, delay);
    }
    allQoutesIDs.forEach((quoteID, index) => {
      const delay = index * 1000;
      // Call createQuoteFunction with a delay
      callCreateQuoteFunctionWithDelay(quoteID, delay);
    });
  } catch (error) {
    console.log(error.message);
  }
}
// Call the async function
module.exports = {
  sendAllQuoteFunction, // Export the createItem function
};
