const dotenv = require("dotenv");
dotenv.config();
const connectDB = require("./config/db");
const app = require("./server");

// Connect to MongoDB
if (process.env.NODE_ENV !== "test") {
  connectDB();
}

const PORT = process.env.PORT || 6200;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
