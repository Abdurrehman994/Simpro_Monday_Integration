const mysql = require("mysql2");
const { createQuoteFunction } = require("./createQouteinMonday.js");
const { updateQuoteFunction } = require("./updateQouteinMonday.js");
const { updateSimproQoute } = require("./updateSimproQoute.js");
const cron = require("cron");
//Query the database and create quotes
const createQuotes = async () => {
  console.log("running CreateQuote cron job!");

  const connection = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
  });

  const createQuery = `
      SELECT distinct quote_id FROM webhook_calls
      WHERE success = 0 AND platform = 'simpro' AND type = 'created';
    `;

  connection.query(createQuery, (err, results, fields) => {
    if (err) {
      console.error("Error querying the database:", err);
      return;
    }

    results.forEach(async (result) => {
      const quote_id = result.quote_id; // Replace with the appropriate column name
      // Implement your logic to create the quote using the content
      console.log("Creating quote:", quote_id);
      // Your code to create the quote goes here
      await createQuoteFunction(quote_id);
    });
  });
};

// Run the quote creation at regular intervals using cron

const createQuoteCronJob = new cron.CronJob("* * * * *", createQuotes); // Run every hour

createQuoteCronJob.start();

const updateQuotes = async () => {
  console.log("running UpdateQuote cron job!");

  const connection = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
  });
  const updateQuery = `
      SELECT distinct quote_id FROM webhook_calls
      WHERE success = 0 AND platform = 'simpro' AND type = 'updated';
    `;

  connection.query(updateQuery, (err, results, fields) => {
    if (err) {
      console.error("Error querying the database:", err);
      return;
    }

    results.forEach(async (result) => {
      const quote_id = result.quote_id; // Replace with the appropriate column name
      // Implement your logic to create the quote using the content
      console.log("Updating quote:", quote_id);
      // Your code to create the quote goes here
      await updateQuoteFunction(quote_id);
    });
  });
};
// Run the quote creation at regular intervals using cron
const updateQuoteCronJob = new cron.CronJob("* * * * *", updateQuotes); // Run every hour
updateQuoteCronJob.start();

const mondayUpateQuotes = async () => {
  console.log("running mondayUpateQuotes cron job!");

  const connection = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
  });

  const mondayUpdateQuery = `
      SELECT distinct quote_id,body FROM webhook_calls
      WHERE success = 0 AND platform = 'monday' AND type = 'updated';
    `;

  connection.query(mondayUpdateQuery, (err, results, fields) => {
    if (err) {
      console.error("Error querying the database:", err);
      return;
    }

    results.forEach(async (result) => {
      const quote_id = result.quote_id; // Replace with the appropriate column name
      const linkedPulseIds = result.body.event.value.linkedPulseIds;
      if (linkedPulseIds) {
        const statusId = linkedPulseIds[0].linkedPulseId;
        // Implement your logic to create the quote using the content
        console.log("Updating quote:", quote_id);
        // Your code to create the quote goes here
        await updateSimproQoute(statusId, quote_id);
      }
    });
  });
};
// Run the quote creation at regular intervals using cron
const mondayUpdateCronJob = new cron.CronJob("* * * * *", mondayUpateQuotes); // Run every hour

mondayUpdateCronJob.start();

// createQuotes();

// updateQuotes();

// mondayUpateQuotes();
