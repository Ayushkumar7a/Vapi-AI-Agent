# Vapi AI Agent Webhook & Custom LLM Server

An AI-powered voice agent backend built using Node.js and Express. It acts as both a **Vapi Webhook Server** and a **Vapi Custom LLM Server**, equipped with a built-in **Lead Capture & Appointment Booking system** and a local admin dashboard.

---

## 🌟 Key Features

- **Dual-Mode Integration**:
  - **Custom LLM Endpoint**: Serves as a custom brain for your agent with support for Server-Sent Events (SSE) streaming.
  - **Webhook Server**: Handles lifecycle events like `status-update`, `assistant-request`, and `tool-calls` seamlessly.
- **Lead Booking & Scheduling Tool**: Included `bookAppointment` tool handler that checks for conflicts (preventing double-booking) and saves leads directly to a local JSON database.
- **Admin Dashboard**: Live status monitor and bookings table at `http://localhost:3000/`.
- **Friendly Router**: Customized GET handlers prevent blank pages or errors if endpoints are opened directly in a web browser.

---

## 🛠️ Tech Stack

- **Backend**: Node.js & Express
- **API Client**: `node-fetch` (OpenAI integration)
- **Environment**: `dotenv`
- **Database**: Local JSON storage (`bookings.json`)

---

## 🚀 Local Quickstart

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/Ayushkumar7a/Vapi-AI-Agent.git
cd Vapi-AI-Agent
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Open `.env` and fill in your keys:
```env
OPENAI_KEY=your_openai_api_key
VAPI_KEY=your_vapi_api_key
PORT=3000
```

### 3. Start the Server
Run the server in development watch mode (automatically restarts on file changes):
```bash
npm run dev
```
Verify it is running by visiting: **[http://localhost:3000](http://localhost:3000)**

### 4. Tunnel Local Port to the Internet
Since Vapi needs to connect to your local machine, run `ngrok` (in a separate terminal) to create a public HTTPS tunnel:
```bash
ngrok http 3000
```
Copy the generated forwarding URL (e.g. `https://xxxx.ngrok-free.app`).

---

## ⚙️ Connecting to Vapi Dashboard

### Step A: Configure Webhook/Server URL
1. Log in to your **[Vapi Dashboard](https://dashboard.vapi.ai/)**.
2. Navigate to **Assistants** and select your assistant.
3. Scroll down to the **Advanced** section.
4. In the **Server URL** input box, paste your ngrok URL:
   ```
   https://your-ngrok-subdomain.ngrok-free.app/vapi-webhook
   ```
5. Click **Publish** (or **Save**) in the top right.

### Step B: Setup the Booking Tool (Optional but Recommended)
To let your voice agent schedule appointments:
1. Go to **Tools** in the left sidebar of the Vapi Dashboard.
2. Click **Create Tool** and choose **Function**.
3. Name the function: `bookAppointment`
4. Paste this JSON schema into the **Parameters** box:
   ```json
   {
     "type": "object",
     "properties": {
       "name": {
         "type": "string",
         "description": "The name of the customer booking the appointment."
       },
       "date_time": {
         "type": "string",
         "description": "The requested date and time (e.g. 'Monday at 2:00 PM')."
       },
       "reason": {
         "type": "string",
         "description": "The reason or purpose of the appointment."
       },
       "email": {
         "type": "string",
         "description": "The customer's email address."
       },
       "phone": {
         "type": "string",
         "description": "The customer's phone number."
       }
     },
     "required": ["name", "date_time"]
   }
   ```
5. Click **Save**.
6. Go back to your **Assistant** -> **Tools** tab, and toggle the `bookAppointment` tool to **ON**.
7. In your assistant's system instructions, add:
   > *"When the customer wants to book an appointment, ask for their name, date/time, and use the bookAppointment tool."*

Now, call your agent, schedule an appointment, and watch it immediately appear on your local dashboard at `http://localhost:3000`!
