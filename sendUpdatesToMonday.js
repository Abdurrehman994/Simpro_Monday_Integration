const { getQuoteTimelines } = require("./getSimproData.js");
const { createUpdate, getItemId } = require("./server.js");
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

async function sendUpdateQuoteFunction(Quote_id) {
  try {
    const quote_id = Quote_id;
    const messagesData = await getQuoteTimelines(quote_id);
    // Now you can use the quoteData object here or perform further operations with it
    // console.log("Complete messages Quote Data:", messagesData);
    const board_id = 4655960067;
    const Itemid = await getItemId(board_id, "name", quote_id);
    console.log("Itemid", Itemid);

    await createUpdate(Itemid, messagesData);
  } catch (error) {
    console.log(error.message);
  }
}
// Call the async function
module.exports = {
  sendUpdateQuoteFunction, // Export the createItem function
};
