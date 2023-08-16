const { createQuoteFunction } = require("./createQouteinMonday.js");
const { updateQuoteFunction } = require("./updateQouteinMonday.js");
const { updateSimproQoute } = require("./updateSimproQoute.js");
const db = require("./db");
const cron = require("cron");
//Query the database and create quotes
const createQuotes = () => {
  console.log("running CreateQuote cron job!");

  const createQuery =
    "SELECT distinct quote_id FROM webhook_calls WHERE success = 0 AND platform = 'simpro' AND type = 'created'";

  db.executeQuery(createQuery)
    .then(([rows, fields]) => {
      // Handle query results
      console.log("rows", rows);
      rows.forEach(async (row) => {
        const quote_id = row.quote_id; // Replace with the appropriate column name
        // Implement your logic to create the quote using the content
        console.log("Creating quote:", quote_id);
        // Your code to create the quote goes here
        await createQuoteFunction(quote_id);
      });
    })
    .catch((err) => {
      // Handle errors
      console.log(err.message);
    });
};

// Run the quote creation at regular intervals using cron

const createQuoteCronJob = new cron.CronJob("* * * * *", createQuotes); // Run every hour

createQuoteCronJob.start();

const updateQuotes = async () => {
  console.log("running UpdateQuote cron job!");

  const updateQuery = `
      SELECT distinct quote_id FROM webhook_calls
      WHERE success = 0 AND platform = 'simpro' AND type = 'updated';
    `;

  db.executeQuery(updateQuery)
    .then(([rows, fields]) => {
      // Handle query results
      console.log("rows", rows);
      rows.forEach(async (row) => {
        const quote_id = row.quote_id; // Replace with the appropriate column name
        // Implement your logic to create the quote using the content
        console.log("Updating quote:", quote_id);
        // Your code to create the quote goes here
        await updateQuoteFunction(quote_id);
      });
    })
    .catch((err) => {
      // Handle errors
      console.log(err.message);
    });
};
// Run the quote creation at regular intervals using cron
const updateQuoteCronJob = new cron.CronJob("* * * * *", updateQuotes); // Run every hour
updateQuoteCronJob.start();

const mondayUpateQuotes = async () => {
  console.log("running mondayUpateQuotes cron job!");

  const mondayUpdateQuery = `
      SELECT distinct quote_id,body FROM webhook_calls
      WHERE success = 0 AND platform = 'monday' AND type = 'updated';
    `;

  db.executeQuery(mondayUpdateQuery)
    .then(([rows, fields]) => {
      // Handle query results
      console.log("rows", rows);
      rows.forEach(async (row) => {
        const quote_id = row.quote_id; // Replace with the appropriate column name
        const linkedPulseIds = row.body.event.value.linkedPulseIds;
        if (linkedPulseIds) {
          const statusId = linkedPulseIds[0].linkedPulseId;
          // Implement your logic to create the quote using the content
          console.log("Updating quote:", quote_id);
          // Your code to create the quote goes here
          await updateSimproQoute(statusId, quote_id);
        }
      });
    })
    .catch((err) => {
      // Handle errors
      console.log(err.message);
    });
};
// Run the quote creation at regular intervals using cron
const mondayUpdateCronJob = new cron.CronJob("* * * * *", mondayUpateQuotes); // Run every hour

mondayUpdateCronJob.start();

// createQuotes();

// updateQuotes();

// mondayUpateQuotes();
