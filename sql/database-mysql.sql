CREATE TABLE Users(
    user_id CHAR(20) NOT NULL PRIMARY KEY,
    user_fname VARCHAR(50) CHARACTER SET utf8 NOT NULL,
    user_lname VARCHAR(50) CHARACTER SET utf8 NOT NULL,
    user_email VARCHAR(100) NOT NULL,
    user_phone CHAR(10),
    user_password VARCHAR(255) CHARACTER SET utf8 NOT NULL, -- stores a bcrypt hash, not the plaintext password
    user_category VARCHAR(50)
);

CREATE TABLE Issuer(
    issuer_id CHAR(20) NOT NULL PRIMARY KEY,
    issuer_name VARCHAR(200) CHARACTER SET utf8 NOT NULL,
    issuer_taxpayer_no CHAR(20) NOT NULL,
    issuer_phone CHAR(20),
    issuer_phone2 CHAR(20),
    issuer_fax CHAR(20),
    issuer_email VARCHAR(50),
    issuer_branch VARCHAR(100) CHARACTER SET utf8,
    issuer_add_line1 VARCHAR(500) CHARACTER SET utf8 NOT NULL,
    issuer_add_line2 VARCHAR(500) CHARACTER SET utf8,
    issuer_province VARCHAR(200) CHARACTER SET utf8 NOT NULL,
    issuer_postcode CHAR(5) NOT NULL
);

CREATE TABLE Customer(
    cust_id CHAR(20) NOT NULL PRIMARY KEY,
    cust_name VARCHAR(200) CHARACTER SET utf8 NOT NULL,
    cust_taxpayer_no CHAR(20) NOT NULL,
    cust_phone CHAR(20),
    cust_phone2 CHAR(20),
    cust_fax CHAR(20),
    cust_email VARCHAR(50),
    cust_branch VARCHAR(100) CHARACTER SET utf8,
    cust_add_line1 VARCHAR(500) CHARACTER SET utf8 NOT NULL,
    cust_add_line2 VARCHAR(500) CHARACTER SET utf8,
    cust_province VARCHAR(200) CHARACTER SET utf8 NOT NULL,
    cust_postcode CHAR(5) NOT NULL
);

CREATE TABLE Receipt(
    receipt_id CHAR(20) NOT NULL PRIMARY KEY,
    rec_type VARCHAR(50) NOT NULL,
    rec_issuedate DATE NOT NULL,
    rec_duedate DATE,
    rec_ref CHAR(20), 
    rec_receipt_no CHAR(20), 
    rec_category VARCHAR(100),
    rec_subtotal DECIMAL(21,5),
    rec_discount DECIMAL(21,5),
    rec_total DECIMAL(21,5),
    rec_vat DECIMAL(21,5),
    rec_net_total DECIMAL(21,5) NOT NULL,
    rec_net_total_inwords VARCHAR(500),
    rec_note VARCHAR(500) CHARACTER SET utf8,
    rec_status VARCHAR(100),
    rec_new_subtotal DECIMAL(21,5),
    rec_difference DECIMAL(21,5),
    rec_image VARCHAR(1000),
    rec_form VARCHAR(100),
    rec_user_id CHAR(20), FOREIGN KEY (rec_user_id) REFERENCES Users(user_id),
    rec_issuer_id CHAR(20), FOREIGN KEY (rec_issuer_id) REFERENCES Issuer(issuer_id),
    rec_cust_id CHAR(20), FOREIGN KEY (rec_cust_id) REFERENCES Customer(cust_id)
);

CREATE TABLE Item(
    item_id CHAR(20) NOT NULL PRIMARY KEY,
    item_row_no INT,
    item_description VARCHAR(200) CHARACTER SET utf8 NOT NULL,
    item_qty INT NOT NULL,
    item_unitprice DECIMAL(21,5),
    item_amount DECIMAL(21,5) NOT NULL,
    item_receipt_id CHAR(20), FOREIGN KEY (item_receipt_id) REFERENCES Receipt(receipt_id)
);