require("dotenv").config();
const express = require("express");
const path = require("path");
const session = require("express-session");
const cookieParser = require("cookie-parser");
const i18n = require("i18n");
const mongoose = require("mongoose"); // ADD THIS

const app = express();

/* =======================
   MONGODB CONNECTION
======================= */
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("MongoDB connection error:", error);
    process.exit(1); // Exit if database connection fails
  }
};

// Connect to database
connectDB();

/* =======================
   ROUTES
======================= */
const userRoutes = require("./routes/userRoute");
const dashboardRoutes = require("./routes/dashboardRoutes");
const homepageRoutes = require("./routes/homepageRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const orderRoutes = require("./routes/orderRoutes");
const productdetailsRoute = require("./routes/productdetailsRoutes");
const cartRoutes = require("./routes/cartRoute");

// NEW: Import the error handlers
const { notFoundHandler, errorHandler } = require("./utils/errorHandle");

/* =======================
   MIDDLEWARE
======================= */
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

/* =======================
   SESSION (NO DATABASE)
======================= */
app.use(
  session({
    secret: "secret-key",
    resave: false,
    saveUninitialized: true,
  })
);

/* =======================
   i18n CONFIG
======================= */
i18n.configure({
  locales: ["en", "ar"],
  defaultLocale: "en",
  queryParameter: "lang",
  directory: path.join(__dirname, "locales"),
  autoReload: true,
  syncFiles: true,
});

app.use(i18n.init);

/* =======================
   GLOBAL VARIABLES
======================= */
app.use((req, res, next) => {
  res.locals.isLoggedIn = req.session.isLoggedIn || false;
  res.locals.role = req.session.role || null;
  next();
});

/* =======================
   STATIC FILES & VIEW ENGINE
======================= */
app.use(express.static(path.join(__dirname, "public")));

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

/* =======================
   ROUTE USE
======================= */
app.use("/", userRoutes);
app.use("/", dashboardRoutes);
app.use("/", homepageRoutes);
app.use("/categories", categoryRoutes);
app.use("/", orderRoutes);
app.use("/", productdetailsRoute);
app.use("/", cartRoutes);

/* =======================
   404 HANDLER (NEW)
======================= */
app.use(notFoundHandler);

/* =======================
   ERROR HANDLER (NEW - MUST BE LAST)
======================= */
app.use(errorHandler);

/* =======================
   START SERVER
======================= */
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});