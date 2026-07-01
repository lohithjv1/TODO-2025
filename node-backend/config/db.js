const mongoose = require("mongoose");

const connectDB = async () => {
  try {
     mongoose.connect(process.env.MONGO_URL);

    console.log("✅ connect aythu kanla");
  } catch (err) {
    console.error("❌ MongoDB Connect agilla mudhevi:", err.message);
    process.exit(1);
  }
};

module.exports = connectDB;