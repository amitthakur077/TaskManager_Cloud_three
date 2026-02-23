require("dotenv").config();
const express = require("express");
const sql = require("mssql");
const bodyParser = require("body-parser");

const app = express();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));
app.set("view engine", "ejs");


// Azure SQL connection config
const config = {
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    server: process.env.DB_SERVER,
    database: process.env.DB_NAME,
    options: {
        encrypt: true
    }
};


// Connect to database
let pool=sql.connect(config).then((pool) => {
    console.log("Connected to Azure SQL");
    return pool
}).catch(err => console.log(err));


// Show tasks
app.get("/", async (req, res) => {

    const result = await sql.query("SELECT * FROM Tasks ORDER BY createdAt DESC");

    res.render("index", { tasks: result.recordset });

});


// Add task
app.post("/add", async (req, res) => {

    const title = req.body.title;
    const description = req.body.description;

    await sql.query`
        INSERT INTO Tasks (title, description)
        VALUES (${title}, ${description})
    `;

    res.redirect("/");
});


// Delete task
app.get("/delete/:id", async (req, res) => {

    const id = req.params.id;

    await sql.query`
        DELETE FROM Tasks WHERE id = ${id}
    `;

    res.redirect("/");
});


app.listen(process.env.PORT, () => {
    console.log("Server running on http://localhost:3000");
});