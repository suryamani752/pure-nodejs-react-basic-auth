const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 5000;
const DATA_FILE = path.join(__dirname, "data.json"); // data.json ka exact path

const server = http.createServer((req, res) => {
  // manual cors handling (taki react is server se connect kar sake)
  res.setHeader("Access-Control-Allow-Origin", "http://localhost:5173"); // localhost:5173 origin ko allow karna
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS"); // allowed methods
  res.setHeader("Access-Control-Allow-Headers", "Content-Type"); // allowed headers

  // 2. preflight request handle karna
  // agar regquest method OPTIONS hai, toh sirf success status(204) bhej kar end kar dete hai
  if (req.method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
  }

  if (req.url === "/signup" && req.method === "POST") {
    let body = "";

    // jab data chunks mein aana shuru ho
    req.on("data", (chunk) => {
      body += chunk.toString(); // chunks ko string mein convert karke jodte jao
    });

    // jab poora data aa jaaye
    req.on("end", () => {
      try {
        const newUser = JSON.parse(body);
        const { username, email, password } = newUser;
        if (!username || !email || !password) {
          res.writeHead(400, { "content-type": "application/json" });
          return res.end(JSON.stringify({ error: "All fields are required" }));
        }

        // step A: file se purana data read karna
        fs.readFile(DATA_FILE, "utf-8", (err, data) => {
          if (err) {
            res.writeHead(500, { "content-type": "application/json" });
            return res.end(
              JSON.stringify({ error: "server error: unable to read file" }),
            );
          }
          let users = [];
          if (data) {
            users = JSON.parse(data); //file ke data ko array mein convert karna
          }

          // step b: check karna ki email pehle se exist karta hai ya nahi
          const userExists = users.find((u) => u.email === email);
          if (userExists) {
            res.writeHead(409, { "content-type": "application/json" }); // 409 ka matalb conflict
            return res.end(
              JSON.stringify({
                error: "Ye email pahle se registred hai! please login in",
              }),
            );
          }

          // step c: naya user array mein daalna
          users.push({ username, email, password });

          // step d: array ko wapas JSON String banakar data.json mein save karna
          fs.writeFile(DATA_FILE, JSON.stringify(users, null, 3), (err) => {
            if (err) {
              res.writeHead(500, { "content-type": "application/json" });
              return res.end(
                JSON.stringify({ error: "Server error: Data save nahi hua" }),
              );
            }
            // success response bhejna
            res.writeHead(201, { "content-type": "application/json" });
            return res.end(
              JSON.stringify({
                message: "signup successful! Aap login kar sakte hain",
              }),
            );
          });
        });
      } catch (error) {
        // agar client ne valid json nahi bheja
        res.writeHead(400, { "content-type": "application/json" });
        return res.end(JSON.stringify({ error: "Invalid JSON format" }));
      }
    });
    return;
  }

  if (req.url == "/login" && req.method === "POST") {
    let body = "";

    // jab data chunks mein aana shuru ho
    req.on("data", (chunk) => {
      body += chunk.toString(); // chunks ko string mein convert karke jodte jao
    });
    // jab poora data aa jaaye
    req.on("end", () => {
      try {
        const newUser = JSON.parse(body);
        const { email, password } = newUser;
        if (!email || !password) {
          res.writeHead(400, { "content-type": "application/json" });
          return res.end(JSON.stringify({ error: "All fields are required" }));
        }

        // step A: file se purana data read karna
        fs.readFile(DATA_FILE, "utf-8", (err, data) => {
          if (err) {
            res.writeHead(500, { "content-type": "application/json" });
            return res.end(
              JSON.stringify({ error: "server error: unable to read file" }),
            );
          }
          let users = [];
          if (data) {
            users = JSON.parse(data); //file ke data ko array mein convert karna
          }

          // step b: user check karna (kya email database mein hai ?)
          const user = users.find((u) => u.email === email);

          if (!user) {
            res.writeHead(404, { "content-type": "application/json" });
            return res.end(
              JSON.stringify({ error: "user nahi mila! please signup first" }),
            );
          }

          // step c: password
          if (user.password !== password) {
            res.writeHead(401, { "content-type": "application/json" });
            return res.end(JSON.stringify({ error: "Galat Password" }));
          }

          // success response (login successful)
          res.writeHead(200, { "content-type": "application/json" });
          return res.end(
            JSON.stringify({
              message: "Login successful",
              user: { email: user.email },
            }),
          );
        });
      } catch (error) {
        // agar client ne valid json nahi bheja
        res.writeHead(400, { "content-type": "application/json" });
        return res.end(JSON.stringify({ error: "Invalid JSON format" }));
      }
    });
    return;
  }

  // 3. basic test Route
  // check karne ke liye ki server sahi chal raha hai ya nahi
  if (req.url === "/" && req.method === "GET") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(
      JSON.stringify({ message: "Pure Node.js Backend is running perfectly" }),
    );
    return;
  }

  // 4. fallback Route (agar koi aisi API Call kare jo exist nahi karti)
  res.writeHead(404, { "content-type": "application/json" });
  res.end(JSON.stringify({ error: "Route not found" }));
});

server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
