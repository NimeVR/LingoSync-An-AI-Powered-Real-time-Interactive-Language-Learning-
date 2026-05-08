# How to Connect Two Friends on the Same WiFi

Follow these steps to run the AI Language Learning Platform on two different laptops connected to the same internet/WiFi network.

## 1. Prepare the Host Laptop (Laptop A)

Laptop A will act as the server.

1.  **Find your Local IP Address**:
    *   Open **Command Prompt**.
    *   Type `ipconfig` and press Enter.
    *   Look for "IPv4 Address" under your active connection (e.g., `192.168.1.15`).
    *   **Keep this IP address handy.**

2.  **Ensure Ports are Open**:
    *   The application uses ports **3000** (Frontend) and **5000** (Backend).
    *   If you have a firewall, ensure it allows incoming connections on these ports.

3.  **Start the Backend**:
    *   Open a terminal in the `backend` folder.
    *   Run: `node server.js`
    *   (If you get `EADDRINUSE`, run `netstat -ano | findstr :5000`, kill the PID, then restart).

4.  **Start the Frontend**:
    *   Open another terminal in the `frontend` folder.
    *   Run: `npm start`
    *   Your browser will open `http://localhost:3000`.

## 2. Connect from the Friend's Laptop (Laptop B)

1.  **Ensure Connection**:
    *   Make sure Laptop B is on the **same WiFi** as Laptop A.
2.  **Open the App**:
    *   Open a browser on Laptop B.
    *   In the address bar, type: `http://<LAPTOP-A-IP>:3000`
    *   Example: `http://192.168.1.15:3000`

## 3. Starting a Match

1.  **Login/Register**: Both users must log in with their accounts.
2.  **Click "Connect with Friend"**: Both users click the "Connect with Friend" button on their respective dashboards.
3.  **Start Match**: Both users click "Start Match" inside the modal.
4.  **Wait for Match**: The system will automatically pair you based on your preferred language.

## 4. Match Logic & Winner Declaration

*   **Turn-Based Chat**: The match lasts for **6 turns** (3 turns per person).
*   **Topic-Focused**: You will be given a random topic (e.g., "Food"). You must speak about this topic in your chosen language.
*   **Bilingual Display**: Every spoken message is automatically translated and displayed in both languages.
*   **AI Scoring**: After each turn, the AI evaluates:
    *   **Language Accuracy**: Are you using the correct language?
    *   **Topic Relevance**: Are you talking about the assigned topic?
*   **Real-time Leaderboard**: You can see your partner's score and your own after every message.
*   **Winner Declaration**: After 6 turns, the total scores are compared, and the **Winner** is declared with a trophy screen!

## 5. Enabling Microphone (IMPORTANT)

Browsers (Chrome/Edge) block the microphone on local networks by default. Since we are using a local IP, the easiest and most reliable way to fix this is the **Chrome Flag Workaround**.

**Do this on the friend's laptop (Laptop B):**
1.  Open Chrome or Edge and go to: `chrome://flags/#unsafely-treat-insecure-origin-as-secure`
2.  Find the setting and change it to **Enabled**.
3.  In the text box provided, type your laptop's address: `http://192.168.1.13:3000`
4.  Click the **Relaunch** button at the bottom of the screen.
5.  Now the microphone and voice will work perfectly on `http`!

## Troubleshooting

*   **Connection Timed Out**: Ensure Laptop A's firewall is not blocking port 3000/5000.
*   **Socket Error**: Ensure both laptops are truly on the same network.
*   **Translation Delay**: The first translation might take a moment as the Python model loads.
*   **SSL Error**: If you see an SSL error, make sure the URL starts with `http://` (not https).
