import express from "express";
import bodyParser from "body-parser";
import fetch from "node-fetch";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";

dotenv.config();

const BOOKINGS_FILE = path.join(process.cwd(), "bookings.json");

// Helper to read bookings
function getBookings() {
  try {
    if (!fs.existsSync(BOOKINGS_FILE)) {
      fs.writeFileSync(BOOKINGS_FILE, JSON.stringify([]));
    }
    const data = fs.readFileSync(BOOKINGS_FILE, "utf8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading bookings:", err);
    return [];
  }
}

// Helper to save a booking
function saveBooking(booking) {
  try {
    const bookings = getBookings();
    bookings.push({
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      ...booking
    });
    fs.writeFileSync(BOOKINGS_FILE, JSON.stringify(bookings, null, 2));
    return true;
  } catch (err) {
    console.error("Error saving booking:", err);
    return false;
  }
}

const app = express();
app.use(bodyParser.json());

const OPENAI_KEY = process.env.OPENAI_KEY;

app.get("/", (req, res) => {
  const bookings = getBookings();
  const bookingsHtml = bookings.length === 0 
    ? `<div style="color: #6b7280; text-align: center; padding: 2rem 0; font-size: 0.95rem;">No appointments booked yet. Try calling your agent to book one!</div>`
    : `
      <table style="width: 100%; border-collapse: collapse; margin-top: 1rem; font-size: 0.9rem;">
        <thead>
          <tr style="border-bottom: 1px solid #374151; color: #9ca3af; text-align: left;">
            <th style="padding: 0.75rem 0.5rem;">Customer</th>
            <th style="padding: 0.75rem 0.5rem;">Date & Time</th>
            <th style="padding: 0.75rem 0.5rem;">Purpose</th>
          </tr>
        </thead>
        <tbody>
          ${bookings.map(b => `
            <tr style="border-bottom: 1px solid #1f2937; color: #e5e7eb;">
              <td style="padding: 0.75rem 0.5rem;">
                <div style="font-weight: 600; color: #ffffff;">${b.name || "N/A"}</div>
                <div style="font-size: 0.75rem; color: #9ca3af;">${b.email || b.phone || ""}</div>
              </td>
              <td style="padding: 0.75rem 0.5rem; color: #60a5fa; font-family: ui-monospace, monospace;">
                ${b.date_time || "N/A"}
              </td>
              <td style="padding: 0.75rem 0.5rem; color: #d1d5db;">
                ${b.reason || "General Consultation"}
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;

  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Vapi AI Agent Webhook Server</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          background: #0b0f19;
          color: #f3f4f6;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          margin: 0;
          padding: 2rem 1rem;
          box-sizing: border-box;
        }
        .container {
          background: #111827;
          border: 1px solid #1f2937;
          padding: 2.5rem;
          border-radius: 16px;
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.3);
          width: 100%;
          max-width: 680px;
        }
        .header {
          text-align: center;
          margin-bottom: 2rem;
        }
        .status-badge {
          background: rgba(16, 185, 129, 0.1);
          border: 1px solid rgba(16, 185, 129, 0.3);
          color: #10b981;
          padding: 0.375rem 1rem;
          border-radius: 9999px;
          font-size: 0.875rem;
          font-weight: 600;
          display: inline-block;
          margin-bottom: 1.25rem;
        }
        h1 {
          font-size: 1.75rem;
          font-weight: 700;
          margin: 0 0 0.5rem 0;
          color: #ffffff;
        }
        .desc {
          color: #9ca3af;
          font-size: 0.95rem;
          line-height: 1.5;
          margin: 0;
        }
        .info-box {
          background: #1f2937;
          border-radius: 8px;
          padding: 1rem;
          margin-bottom: 2rem;
        }
        .info-title {
          font-size: 0.75rem;
          text-transform: uppercase;
          color: #8892b0;
          font-weight: 700;
          letter-spacing: 0.05em;
          margin-bottom: 0.35rem;
        }
        .info-value {
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          font-size: 0.875rem;
          color: #60a5fa;
          word-break: break-all;
        }
        .section-title {
          font-size: 1.1rem;
          font-weight: 600;
          margin-bottom: 1rem;
          border-bottom: 1px solid #1f2937;
          padding-bottom: 0.5rem;
          color: #f3f4f6;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .section-badge {
          background: #374151;
          color: #e5e7eb;
          padding: 0.15rem 0.5rem;
          border-radius: 4px;
          font-size: 0.75rem;
        }
        .bookings-container {
          background: #111827;
          border: 1px solid #1f2937;
          border-radius: 8px;
          padding: 0.5rem 1rem;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="status-badge">● Active & Online</div>
          <h1>Vapi AI Agent Server</h1>
          <p class="desc">Your local Express webhook server is running successfully and ready to handle incoming calls and assistant payloads.</p>
        </div>
        
        <div class="info-box">
          <div class="info-title">Webhook Target URL</div>
          <div class="info-value">http://localhost:3000/vapi-webhook</div>
        </div>

        <div>
          <div class="section-title">
            <span>Booked Appointments</span>
            <span class="section-badge">${bookings.length} Total</span>
          </div>
          <div class="bookings-container">
            ${bookingsHtml}
          </div>
        </div>
      </div>
    </body>
    </html>
  `);
});

app.get("/vapi-webhook", (req, res) => {
  res.status(405).send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Method Not Allowed</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          background: #0b0f19;
          color: #f3f4f6;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          margin: 0;
        }
        .container {
          background: #111827;
          border: 1px solid #1f2937;
          padding: 2.5rem;
          border-radius: 16px;
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.3);
          max-width: 480px;
          text-align: center;
        }
        .error-badge {
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.3);
          color: #ef4444;
          padding: 0.375rem 1rem;
          border-radius: 9999px;
          font-size: 0.875rem;
          font-weight: 600;
          display: inline-block;
          margin-bottom: 1.5rem;
        }
        h1 {
          font-size: 1.5rem;
          font-weight: 700;
          margin: 0 0 0.75rem 0;
          color: #ffffff;
        }
        p {
          color: #9ca3af;
          font-size: 0.95rem;
          line-height: 1.5;
          margin: 0 0 2rem 0;
        }
        .back-link {
          color: #60a5fa;
          text-decoration: none;
          font-weight: 600;
          font-size: 0.95rem;
        }
        .back-link:hover {
          text-decoration: underline;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="error-badge">HTTP 405: Method Not Allowed</div>
        <h1>POST-Only Endpoint</h1>
        <p>The <code>/vapi-webhook</code> route is designed to receive <strong>POST</strong> webhooks directly from Vapi's servers, not standard browser <strong>GET</strong> requests.</p>
        <a class="back-link" href="/">&larr; Return to Status Page</a>
      </div>
    </body>
    </html>
  `);
});

app.post("/vapi-webhook", async (req, res) => {
  const body = req.body;
  console.log("Received request body:", JSON.stringify(body, null, 2));

  // Case 1: Custom LLM request (OpenAI-compatible payload containing 'messages')
  if (body.messages) {
    console.log("Handling Custom LLM completion request...");
    const { messages, model, stream, temperature, max_tokens } = body;

    try {
      const gptResp = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${OPENAI_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: model || "gpt-4o-mini",
          messages: messages,
          stream: stream || false,
          temperature: temperature ?? 0.7,
          max_tokens: max_tokens ?? 150
        })
      });

      if (!gptResp.ok) {
        const errorText = await gptResp.text();
        console.error("OpenAI API error:", errorText);
        return res.status(gptResp.status).json({ error: errorText });
      }

      if (stream) {
        console.log("Streaming response using SSE...");
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');

        if (typeof gptResp.body.on === 'function') {
          // Node.js stream support (node-fetch style)
          gptResp.body.on('data', (chunk) => {
            res.write(chunk);
          });
          gptResp.body.on('end', () => {
            res.end();
          });
          gptResp.body.on('error', (err) => {
            console.error("Stream pipe error:", err);
            res.end();
          });
        } else {
          // Standard Web Stream fallback (native fetch style)
          const reader = gptResp.body.getReader();
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            res.write(value);
          }
          res.end();
        }
      } else {
        const data = await gptResp.json();
        res.json(data);
      }
    } catch (error) {
      console.error("Custom LLM request failed:", error);
      res.status(500).json({ error: "Internal Server Error during LLM completion" });
    }
    return;
  }

  // Case 2: Standard Webhook Event request (payload containing 'message' object)
  if (body.message) {
    const { message } = body;
    console.log(`Handling Webhook Event of type: ${message.type}`);

    // A. Dynamic Assistant Configuration Request
    if (message.type === "assistant-request") {
      return res.json({
        assistant: {
          model: {
            provider: "openai",
            model: "gpt-4o-mini",
            messages: [
              { role: "system", content: "You are a friendly AI voice assistant. Keep answers short and clear." }
            ]
          }
        }
      });
    }

    // B. Custom Tool Execution Request
    if (message.type === "tool-calls") {
      const results = [];
      for (const toolCall of message.toolCallList || []) {
        const { name: functionName, arguments: functionArgs } = toolCall.function;
        console.log(`Executing tool call: ${functionName}`, functionArgs);
        
        if (functionName === "bookAppointment") {
          const { name, date_time, reason, email, phone } = functionArgs;
          
          if (!name || !date_time) {
            results.push({
              toolCallId: toolCall.id,
              result: "Error: Missing required fields. Both 'name' and 'date_time' must be provided."
            });
            continue;
          }

          // Simple double-booking check
          const bookings = getBookings();
          const isSlotTaken = bookings.some(b => 
            b.date_time && b.date_time.trim().toLowerCase() === date_time.trim().toLowerCase()
          );

          if (isSlotTaken) {
            results.push({
              toolCallId: toolCall.id,
              result: `The appointment slot at ${date_time} is already booked. Please politely ask the customer to choose a different date or time.`
            });
          } else {
            const success = saveBooking({ name, date_time, reason, email, phone });
            if (success) {
              results.push({
                toolCallId: toolCall.id,
                result: `Successfully booked appointment for ${name} at ${date_time} for ${reason || 'general consultation'}.`
              });
            } else {
              results.push({
                toolCallId: toolCall.id,
                result: "Error: Failed to register booking on the server. Please try again."
              });
            }
          }
        } else {
          // Default fallback response for other tools
          results.push({
            toolCallId: toolCall.id,
            result: `Successfully executed tool: ${functionName}`
          });
        }
      }
      return res.json({ results });
    }

    // C. Transcript Event handling (fallback to OpenAI and legacy instructions output)
    if (message.type === "transcript" || message.transcript) {
      const transcriptText = message.transcript || (message.text ? message.text : "");
      if (transcriptText) {
        console.log("Analyzing transcript event text:", transcriptText);
        try {
          const gptResp = await fetch("https://api.openai.com/v1/chat/completions", {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${OPENAI_KEY}`,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              model: "gpt-4o-mini",
              messages: [
                { role: "system", content: "You are a friendly AI voice assistant. Keep answers short and clear." },
                { role: "user", content: transcriptText }
              ]
            })
          });

          if (gptResp.ok) {
            const gptJson = await gptResp.json();
            const replyText = gptJson.choices[0].message.content;
            console.log("Generated fallback reply:", replyText);
            return res.json({
              instructions: [{
                type: "message",
                message: replyText
              }]
            });
          }
        } catch (error) {
          console.error("OpenAI call failed for transcript webhook:", error);
        }
      }
    }

    // Default response for informational webhook events (status-update, end-of-call-report, etc.)
    return res.json({});
  }

  // Case 3: Fallback for unknown payloads
  console.log("Unknown request payload format received.");
  return res.status(400).json({ error: "Invalid payload format" });
});

app.listen(process.env.PORT || 3000, () =>
  console.log(`Webhook running on port ${process.env.PORT || 3000}`)
);