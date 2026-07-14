require('dotenv').config();
var mysql = require('mysql');
const express = require('express');
const app = express();
const router = express.Router()
const path = require('path');
var bodyParser = require('body-parser');
const cookieparser = require('cookie-parser');
const session = require('express-session');
const bcrypt = require('bcrypt');
const { redirect, json } = require('express/lib/response');
var formidable = require('formidable');
var fs = require('fs');
const {PythonShell} =require('python-shell');

if (!process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET environment variable is required. Set it in your .env file.');
}

app.use(express.json());
app.use(bodyParser.urlencoded());
app.use(bodyParser.json());
app.use(cookieparser());
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 24 * 60 * 60 * 1000
    }
}));

var dbConnection = mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || 'receipt_recognizer'
});

dbConnection.connect(function(err) {
    if (err) {
        console.log("!!!!! DB IS NOT CONNECTED !!!!!");
        throw err;
    }
    console.log("Database Name: receipt-recognizer [Connected!]");
});

// Requires an authenticated session. Use for JSON/data endpoints.
function requireAuthJson(req, res, next) {
    if (!req.session || !req.session.userId) {
        return res.status(401).json({ status: "failed", error: "unauthenticated" });
    }
    next();
}

// Requires an authenticated session. Use for full-page routes.
function requireAuthPage(req, res, next) {
    if (!req.session || !req.session.userId) {
        return res.redirect('/login');
    }
    next();
}

app.use('/',router);
app.use(express.static(path.join(__dirname, 'public')));

router.get('/', function(req, res){
    res.redirect('/home');
});

router.get('/login', function(req, res){
    res.sendFile(path.join(__dirname + '/public/Pages/login.html'));
});

router.get('/test', function(req, res){
    res.sendFile(path.join(__dirname + '/public/Pages/test.html'));
});

router.get('/register', function(req, res){
    res.sendFile(path.join(__dirname + '/public/Pages/signup.html'));
});

router.get('/home', function(req, res){
    res.sendFile(path.join(__dirname + '/public/Pages/home.html'));
});

router.get('/upload', requireAuthPage, function(req, res){
    res.sendFile(path.join(__dirname + '/public/Pages/upload-receipt.html'));
});

router.get('/create-template', requireAuthPage, function(req, res){
    res.sendFile(path.join(__dirname + '/public/Pages/template.html'));
});

router.get('/create-new', requireAuthPage, function(req, res){
    res.sendFile(path.join(__dirname + '/public/Pages/form.html'));
});

router.get('/collection', requireAuthPage, function(req, res){
    res.sendFile(path.join(__dirname + '/public/Pages/receipt-collection.html'));
});

router.get('/get-receipt-collection', requireAuthJson, function(req, res){
    const uid = req.session.userId;
    const sql = 
        "SELECT receipt_id, rec_issuedate, rec_receipt_no, issuer_name, rec_type, rec_status, rec_net_total, rec_image\n" +
        "FROM Receipt\n" +
        "JOIN Issuer ON Issuer.issuer_id = Receipt.rec_issuer_id\n" + 
        "WHERE rec_user_id = ?";

    dbConnection.query(sql, uid, function (err, result) {
        if (err) {
            let message = {"status":"failed", "error":err};
            res.json(message);
        }
        console.log("get receipt for user: " + uid);
        
        res.json(result);
    });
});

router.get('/get-receipt-collection/:q', requireAuthJson, function(req, res){
    const query = '%' + req.params.q + '%';
    const uid = req.session.userId;
    const sql = 
        "SELECT receipt_id, rec_issuedate, rec_receipt_no, issuer_name, rec_type, rec_status, rec_net_total, rec_image\n" +
        "FROM Receipt\n" +
        "JOIN Issuer ON Issuer.issuer_id = Receipt.rec_issuer_id\n" + 
        "WHERE rec_user_id = ? AND issuer_name LIKE ? OR rec_receipt_no LIKE ?";
    dbConnection.query(sql, [uid, query, query], function (err, result) {
        if (err) {
            console.log(err);
            let message = {"status":"failed", "error":err};
            res.json(message);
        }
        console.log("get receipt for user: " + uid + "\tquery: " + query);
        
        res.json(result);
    });
});

router.get('/view-receipt/:id', requireAuthPage, function (req, res) {
    const sql =
        "SELECT *\n" +
        "FROM Receipt\n" +
        "JOIN Issuer ON Issuer.issuer_id = Receipt.rec_issuer_id\n" +
        "JOIN Customer ON Customer.cust_id = Receipt.rec_cust_id\n" +
        "WHERE rec_user_id = ? AND receipt_id = ?";
    const sql_item =
        "SELECT *\n" +
        "FROM Item\n" +
        "WHERE item_receipt_id = ?";
    const uid = req.session.userId;
    const id = req.params.id;

    dbConnection.query(sql, [uid, id], function (err, result) {
        if (err) {
            let message = {"status":"failed", "error":err};
            res.json(message);
        }
        console.log("view receipt id: " + id);
        res.cookie("receipt_json", JSON.stringify(result));

        dbConnection.query(sql_item, id, function (err, result) {
            if (err) {
                let message = {"status":"failed", "error":err};
                res.json(message);
            }
            console.log("get items receipt id: " + id);            
            res.cookie("items_json", JSON.stringify(result));
    
            res.sendFile(path.join(__dirname + '/public/Pages/view-receipt.html'));
        });
    });
});

router.get('/export/upload/:filename', function(req, res){
    const file = __dirname + "/public/upload/" + req.params.filename;
    res.download(file);
});

router.get('/export/pdf/:filename', function(req, res){
    const filename = req.params.filename;
    const file = __dirname + "/public/pdf/" + filename;
    res.download(file);
});

router.get('/export/json/:filename', function(req, res){
    const filename = req.params.filename;
    const file = __dirname + "/public/json/" + filename;
    res.download(file);
});

router.get('/export/csv/:filename', function(req, res){
    const filename = req.params.filename;
    const file = __dirname + "/public/csv/" + filename;
    res.download(file);
});

router.post('/create-from-upload', requireAuthJson, function(req, res){
    var form = new formidable.IncomingForm();
    form.parse(req, function (err, fields, files) {
        var oldpath = files.fileToUpload.filepath;
        var newpath = __dirname + '/public/upload/' + files.fileToUpload.originalFilename;
        fs.copyFile(oldpath, newpath, function (err) {
            if (err) {
                let message = {"status":"failed", "error":err};
                res.json(message);
            }

            //Call python file to get json, then continue the process
            let options = {
                mode: 'text',
                pythonOptions: ['-u'], // get print results in real-time
                scriptPath: 'main-process', //If you are having python_test.py script in same folder, then it's optional.
                args: [newpath] //An argument which can be accessed in the script using sys.argv[1]
            };
         
            PythonShell.run('main.py', options, function (err, result){
                if (err) throw err;
                // result is an array consisting of messages collected
                // during execution of script.
                const json_output = JSON.parse(result.toString());
                console.log('json result: ', json_output);
                res.cookie("receipt_json", JSON.stringify(json_output));
                res.sendFile(path.join(__dirname + '/public/Pages/form-upload.html'))
            });
        });
    });
});

router.post('/create-new', requireAuthJson, function(req,res){
    res.redirect('/view-receipt/RE-3');
});

router.post('/add-issuer', requireAuthJson, function (req, res) {
    const sql_issuer = 
        "INSERT INTO Issuer\n" + 
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
        //id, name, tax_id, phone1, phone2, fax, email, branch, address1, address2, province, postcode
    const sql_check_issuer =
        "SELECT issuer_id, issuer_name, issuer_taxpayer_no\n" + 
        "FROM Issuer";

        let issuer_id           = "";
        const issuer_name       = req.body.issuer_name;
        const issuer_tax_id     = req.body.issuer_tax_id;
        const issuer_phone1     = req.body.issuer_phone1;
        const issuer_phone2     = req.body.issuer_phone2;
        const issuer_fax        = req.body.issuer_fax;
        const issuer_email      = req.body.issuer_email;
        const issuer_branch     = req.body.issuer_branch;
        const issuer_add1       = req.body.issuer_address1;
        const issuer_add2       = req.body.issuer_address2;
        const issuer_province   = req.body.issuer_province;
        const issuer_postcode   = req.body.issuer_postcode;
    
        dbConnection.query(sql_check_issuer, function (err, result) {
            if (err){
                let message = {"status":"failed", "error":err};
                res.json(message);
            }else{
                let found = false;
                for (let i = 0; i < result.length; i++) {
                    const issuer = result[i];
                    if(issuer.issuer_taxpayer_no == issuer_tax_id){
                        found = true;
                        issuer_id = issuer.issuer_id;
                        break;
                    }
                }
    
                if(!found){
                    issuer_id = "IS-" + (result.length + 1);
                    const data = [issuer_id, issuer_name, issuer_tax_id, issuer_phone1, issuer_phone2, issuer_fax, issuer_email, issuer_branch, issuer_add1, issuer_add2, issuer_province, issuer_postcode];
                    dbConnection.query(sql_issuer, data,function (err, result) {
                        if (err){
                            let message = {"status":"failed", "error":err};
                            res.json(message);
                        }else{
                           console.log("Add Issuer Tax Id: " + issuer_tax_id);
                           let message = {"status":"success", "issuer_id":issuer_id};
                           res.json(message);
                        }
                    });
                }else{
                    let message = {"status":"success", "issuer_id":issuer_id};
                    res.json(message);
                }
            }
        });
    
});

router.post('/add-customer', requireAuthJson, function (req, res) {
    const sql_customer = 
        "INSERT INTO Customer\n" + 
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
        //id, name, tax_id, phone1, phone2, fax, email, branch, address1, address2, province, postcode
    const sql_check_customer =
        "SELECT cust_id, cust_name, cust_taxpayer_no\n" + 
        "FROM Customer"

    let cust_id             = "";
    const cust_name         = req.body.cust_name;
    const cust_tax_id       = req.body.cust_tax_id;
    const cust_phone1       = req.body.cust_phone1;
    const cust_phone2       = req.body.cust_phone2;
    const cust_fax          = req.body.cust_fax;
    const cust_email        = req.body.cust_email;
    const cust_branch       = req.body.cust_branch;
    const cust_add1         = req.body.cust_address1;
    const cust_add2         = req.body.cust_address2;
    const cust_province     = req.body.cust_province;
    const cust_postcode     = req.body.cust_postcode;
    dbConnection.query(sql_check_customer, function (err, result) {
        if (err){
            let message = {"status":"failed", "error":err};
            res.json(message);
        }else{
            let found = false;
            for (let i = 0; i < result.length; i++) {
                const cust = result[i];
                if(cust.cust_taxpayer_no == cust_tax_id){
                    found = true;
                    cust_id = cust.cust_id;
                    break;
                }
            }

            if(!found){
                cust_id = "CU-" + (result.length + 1);
                const data = [cust_id, cust_name, cust_tax_id, cust_phone1, cust_phone2, cust_fax, cust_email, cust_branch, cust_add1, cust_add2, cust_province, cust_postcode];
                dbConnection.query(sql_customer, data,function (err, result) {
                    if (err){
                        let message = {"status":"failed", "error":err};
                        res.json(message);
                    }else{
                        console.log("Add Customer Tax Id: " + cust_tax_id);
                        let message = {"status":"success", "cust_id":cust_id};
                        res.json(message); 
                    }
                });
            }else{
                console.log("Found customer tax ID: " + cust_tax_id);
                let message = {"status":"success", "cust_id":cust_id};
                res.json(message);
            }
        }
    });
});

router.post('/add-receipt', requireAuthJson, function (req, res) {
    const sql_receipt =
        "INSERT INTO Receipt\n" +
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
        //id, type, issue_date, due_date, ref, receipt_no, category, subtotal, discount, total, vat, net_total, net_total_in_word,
        //note, status, new_subtotal, difference, image, form, user_id, issuer_id, cust_id
    const sql_check_receipt =
        "SELECT receipt_id, rec_receipt_no\n" + 
        "FROM Receipt"

    let rec_id                  = "";
    const rec_type              = req.body.rec_type;
    const rec_issuedate         = req.body.rec_issuedate;
    const rec_duedate           = req.body.rec_duedate;
    const rec_ref               = req.body.rec_ref;
    const rec_receipt_no        = req.body.rec_receipt_no;
    const rec_category          = req.body.rec_category;
    const rec_subtotal          = req.body.rec_subtotal;
    const rec_discount          = req.body.rec_discount;
    const rec_total             = req.body.rec_total;
    const rec_vat               = req.body.rec_vat;
    const rec_net_total         = req.body.rec_net_total;
    const rec_net_total_in_word = req.body.rec_net_total_in_word
    const rec_note              = req.body.rec_note;
    const rec_status            = req.body.rec_status;
    const rec_new_subtotal      = req.body.rec_new_subtotal;
    const rec_difference        = req.body.rec_difference;
    const rec_image             = req.body.rec_image;
    const rec_form              = "";
    const uid                   = req.session.userId;
    const issuer_id             = req.body.issuer_id;
    const cust_id               = req.body.cust_id;
    dbConnection.query(sql_check_receipt, function (err, result) {
        if (err){
            let message = {"status":"failed", "error":err};
            res.json(message);
        }else{
            let found = false;
            for (let i = 0; i < result.length; i++) {
                const receipt = result[i];
                if(receipt.rec_receipt_no == rec_receipt_no){
                    found = true;
                    break;
                }
            }

            if(!found){
                rec_id = "RE-" + (result.length + 1);
                const data = [rec_id, rec_type, rec_issuedate, rec_duedate, rec_ref, rec_receipt_no, rec_category, rec_subtotal, rec_discount, rec_total,
                    rec_vat, rec_net_total, rec_net_total_in_word, rec_note, rec_status, rec_new_subtotal, rec_difference, rec_image, rec_form, uid, 
                    issuer_id, cust_id];
                dbConnection.query(sql_receipt, data,function (err, result) {
                    if (err){
                        let message = {"status":"failed", "error":err};
                        res.json(message);
                    }else{
                       console.log("Add Receipt Id: " + rec_id);
                       let message = {"status":"success", "rec_id":rec_id};
                       res.json(message); 
                    }
                });
            }else{
                let message = {"status":"failed", "error":"duplicate receipt"};
                res.json(message);
                res.end();
            }
        }
    });
});

router.post('/add-item', requireAuthJson, function (req, res) {
    const sql_item = 
        "INSERT INTO Item\n" +
        "VALUES (?, ?, ?, ?, ?, ?, ?)";
        //id, row_no, description, qty, unitprice, amount, receipt id
    const sql_check_item =
        "SELECT item_id\n" + 
        "FROM Item"

    dbConnection.query(sql_check_item, function (err, result) {
        if (err){
            console.log(err);
            let message = {"status":"failed", "error":err};
            res.json(message);
        }else{
            const item_id = "IT-" + (result.length + 1);
            const item_row = req.body.item_row;
            const item_description = req.body.item_description;
            const item_qty = req.body.item_qty;
            const item_unitprice = req.body.item_unitprice;
            const item_amount = req.body.item_amount;
            const rec_id = req.body.rec_id;
            const data = [item_id, item_row, item_description, item_qty, item_unitprice, item_amount, rec_id];
            dbConnection.query(sql_item, data, function (err, result) {
                if (err){
                    console.log(err);
                    let message = {"status":"failed", "error":err};
                    res.json(message);
                }else{
                    console.log("Add Item ID: " + item_id);
                    let message = {"status":"success", "item_id":item_id};
                    res.json(message);
                }
            });
        }
    });
});

router.post('/mod-issuer', requireAuthJson, function (req, res) {
    const sql_issuer = 
        "UPDATE Issuer\n" + 
        "SET issuer_name = ?," +
            "issuer_taxpayer_no = ?," +
            "issuer_phone = ?," +
            "issuer_phone2 = ?," +
            "issuer_fax = ?," +
            "issuer_email = ?," +
            "issuer_branch = ?," +
            "issuer_add_line1 = ?," +
            "issuer_add_line2 = ?," +
            "issuer_province = ?," +
            "issuer_postcode = ?\n" +
        "WHERE issuer_id = ?";
        //id, name, tax_id, phone1, phone2, fax, email, branch, address1, address2, province, postcode

    const issuer_id         = req.body.issuer_id;
    const issuer_name       = req.body.issuer_name;
    const issuer_tax_id     = req.body.issuer_tax_id;
    const issuer_phone1     = req.body.issuer_phone1;
    const issuer_phone2     = req.body.issuer_phone2;
    const issuer_fax        = req.body.issuer_fax;
    const issuer_email      = req.body.issuer_email;
    const issuer_branch     = req.body.issuer_branch;
    const issuer_add1       = req.body.issuer_address1;
    const issuer_add2       = req.body.issuer_address2;
    const issuer_province   = req.body.issuer_province;
    const issuer_postcode   = req.body.issuer_postcode;

    const data = [issuer_name, issuer_tax_id, issuer_phone1, issuer_phone2, issuer_fax, issuer_email, issuer_branch, issuer_add1, issuer_add2, issuer_province, issuer_postcode, issuer_id];
    dbConnection.query(sql_issuer, data,function (err, result) {
        if (err){
            console.log(sql_issuer);
            console.log(err);
            let message = {"status":"failed", "error":err};
            res.json(message);
        }else{
            console.log("Update Issuer Tax Id: " + issuer_tax_id);
            let message = {"status":"success", "issuer_id":issuer_id};
            res.json(message);
        }
    });    
});

router.post('/mod-customer', requireAuthJson, function (req, res) {
    const sql_cust = 
        "UPDATE Customer\n" + 
        "SET cust_name = ?," +
            "cust_taxpayer_no = ?," +
            "cust_phone = ?," +
            "cust_phone2 = ?," +
            "cust_fax = ?," +
            "cust_email = ?," +
            "cust_branch = ?," +
            "cust_add_line1 = ?," +
            "cust_add_line2 = ?," +
            "cust_province = ?," +
            "cust_postcode = ?\n" +
        "WHERE cust_id = ?";
        //id, name, tax_id, phone1, phone2, fax, email, branch, address1, address2, province, postcode

    const cust_id         = req.body.cust_id;
    const cust_name       = req.body.cust_name;
    const cust_tax_id     = req.body.cust_tax_id;
    const cust_phone1     = req.body.cust_phone1;
    const cust_phone2     = req.body.cust_phone2;
    const cust_fax        = req.body.cust_fax;
    const cust_email      = req.body.cust_email;
    const cust_branch     = req.body.cust_branch;
    const cust_add1       = req.body.cust_address1;
    const cust_add2       = req.body.cust_address2;
    const cust_province   = req.body.cust_province;
    const cust_postcode   = req.body.cust_postcode;

    const data = [cust_name, cust_tax_id, cust_phone1, cust_phone2, cust_fax, cust_email, cust_branch, cust_add1, cust_add2, cust_province, cust_postcode, cust_id];
    dbConnection.query(sql_cust, data,function (err, result) {
        if (err){
            let message = {"status":"failed", "error":err};
            res.json(message);
        }else{
            console.log("Update cust Tax Id: " + cust_tax_id);
            let message = {"status":"success", "cust_id":cust_id};
            res.json(message);
        }
    });    
});

router.post('/mod-receipt', requireAuthJson, function (req, res) {
    const sql_receipt =
        "UPDATE Receipt\n" +
        "SET rec_type = ?," +
            "rec_issuedate = ?," +
            "rec_duedate = ?," +
            "rec_ref = ?," +
            "rec_receipt_no = ?," +
            "rec_category = ?," +
            "rec_subtotal = ?," +
            "rec_discount = ?," +
            "rec_total = ?," +
            "rec_vat = ?," +
            "rec_net_total = ?," +
            "rec_net_total_inwords = ?," +
            "rec_note = ?," +
            "rec_status = ?," +
            "rec_new_subtotal = ?," +
            "rec_difference = ?," +
            "rec_image = ?," +
            "rec_form = ?\n" + 
        "WHERE receipt_id = ?";
        //id, type, issue_date, due_date, ref, receipt_no, category, subtotal, discount, total, vat, net_total, net_total_in_word,
        //note, status, new_subtotal, difference, image, form, user_id, issuer_id, cust_id

    const rec_id                = req.body.rec_id;
    const rec_type              = req.body.rec_type;
    const rec_issuedate         = req.body.rec_issuedate;
    const rec_duedate           = req.body.rec_duedate;
    const rec_ref               = req.body.rec_ref;
    const rec_receipt_no        = req.body.rec_receipt_no;
    const rec_category          = req.body.rec_category;
    const rec_subtotal          = req.body.rec_subtotal;
    const rec_discount          = req.body.rec_discount;
    const rec_total             = req.body.rec_total;
    const rec_vat               = req.body.rec_vat;
    const rec_net_total         = req.body.rec_net_total;
    const rec_net_total_in_word = req.body.rec_net_total_in_word
    const rec_note              = req.body.rec_note;
    const rec_status            = req.body.rec_status;
    const rec_new_subtotal      = req.body.rec_new_subtotal;
    const rec_difference        = req.body.rec_difference;
    const rec_image             = req.body.rec_image;
    const rec_form              = "";

    const data = [rec_type, rec_issuedate, rec_duedate, rec_ref, rec_receipt_no, rec_category, rec_subtotal, rec_discount, rec_total,
        rec_vat, rec_net_total, rec_net_total_in_word, rec_note, rec_status, rec_new_subtotal, rec_difference, rec_image, rec_form, rec_id];
    dbConnection.query(sql_receipt, data, function (err, result) {
        if (err){
            let message = {"status":"failed", "error":err};
            res.json(message);
        }else{
           console.log("Update Receipt Id: " + rec_id);
           let message = {"status":"success", "rec_id":rec_id};
           res.json(message); 
        }
    });
});

router.post('/mod-item', requireAuthJson, function (req, res) {
    const sql_item = 
        "UPDATE Item\n" +
        "SET item_description = ?," +
            "item_qty = ?," +
            "item_unitprice = ?," +
            "item_amount = ?\n" + 
        "WHERE item_id = ?";
        //id, row_no, description, qty, unitprice, amount, receipt id

    const item_id = req.body.item_id;
    const item_description = req.body.item_description;
    const item_qty = req.body.item_qty;
    const item_unitprice = req.body.item_unitprice;
    const item_amount = req.body.item_amount;
    const data = [item_description, item_qty, item_unitprice, item_amount, item_id];
    dbConnection.query(sql_item, data, function (err, result) {
        if (err){
            let message = {"status":"failed", "error":err};
            res.json(message);
        }else{
            console.log("Update Item ID: " + item_id);
            let message = {"status":"success", "item_id":item_id};
            res.json(message);
        }
    });
});

router.post('/register', function (req, res) {
    const sql = 
        "INSERT INTO Users\n" +
        "VALUES (?, ?, ?, ?, ?, ?, ?)";
        //id, fname, lname, email, phone, password, category

    const id        = parseInt(Math.random() * 100000000000).toString();
    const fname     = req.body.fname;
    const lname     = req.body.lname;
    const email     = req.body.email;
    const phone     = req.body.phone;
    const password  = req.body.password;
    const category  = "accountant"

    bcrypt.hash(password, 10, function (err, hash) {
        if (err) {
            let message = {"status":"failed", "error":"unable to process password"};
            return res.json(message);
        }

        dbConnection.query(sql, [id, fname, lname, email, phone, hash, category], function (err, result) {
            if (err){
                let message = {"status":"failed", "error":err};
                res.json(message);
            }else{
               console.log("Register user: " + id);
            }

            res.redirect('/login');
        });
    });
});

router.post('/login', function (req, res){
    const sql =
        "SELECT user_id, user_email, user_password\n" +
        "FROM Users\n" +
        "WHERE user_email = ?";

    const email     = req.body.email;
    const password  = req.body.password;

    dbConnection.query(sql, email, function (err, result){
        if (err){
            console.log(err);
            let message = {"status":"failed", "error":err};
            return res.json(message);
        }

        if (result.length === 0) {
            return res.redirect("/login");
        }

        bcrypt.compare(password, result[0].user_password, function (err, match) {
            if (err) {
                let message = {"status":"failed", "error":"unable to verify password"};
                return res.json(message);
            }

            if (match) {
                console.log("User: " + result[0].user_id + " has logged in");
                req.session.userId = result[0].user_id;
                res.cookie("loggedIn", "1", { httpOnly: false, sameSite: 'lax' });
                res.redirect("/home");
            } else {
                res.redirect("/login");
            }
        });
    });
});

router.get('/logout', function (req, res) {
    req.session.destroy(function () {
        res.clearCookie('loggedIn');
        res.redirect('/login');
    });
});

app.listen(8080, function(){
    console.log("Listening at Port " + 8080);
});
