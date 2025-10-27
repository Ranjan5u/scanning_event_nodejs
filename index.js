import express from "express";
import bodyParser from "body-parser";
import "dotenv/config";
import pass from "./routes/pass.js";
import front from "./routes/front.js";
import monitoring from "./routes/monitoring.js";
import excel_sheet from "./routes/excel_sheet.js";
import path from "path";
import session from "express-session"
const app = express();
const PORT = process.env.PORT;
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.set("views", path.join(process.cwd(), "views"));
app.set("view engine", "ejs");


app.use(session({
  secret: process.env.SESSION_SECRET || 'ema_api',
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false, maxAge: 1000 * 60 * 60, sameSite: 'Lax' }
}));

app.use("/api_new/AppController", pass);
app.use("/pass", front);
app.use("/monitoring", monitoring);
app.use("/member", excel_sheet);


app.listen(PORT || 5418, () => {
  console.log(`Listening at port ${PORT}`);
});
