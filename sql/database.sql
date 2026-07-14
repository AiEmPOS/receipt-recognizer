Create Database ReceiptRecognizer
GO

USE ReceiptRecognizer
GO

CREATE TABLE Users(
user_id NCHAR(20) NOT NULL PRIMARY KEY,
user_fname NVARCHAR(50) NOT NULL,
user_lname NVARCHAR(50) NOT NULL,
user_email NVARCHAR(100) NOT NULL,
user_phone NCHAR(10),
user_password NVARCHAR(255) NOT NULL, -- stores a bcrypt hash, not the plaintext password
user_category NVARCHAR(50)
)

CREATE TABLE Item(
item_id NCHAR(20) NOT NULL PRIMARY KEY,
item_row_no INT,
item_description NVARCHAR(200) NOT NULL,
item_qty INT NOT NULL,
item_unitprice DECIMAL(21,5),
item_amount DECIMAL(21,5) NOT NULL
)

CREATE TABLE Issuer(
issuer_id NCHAR(20) NOT NULL PRIMARY KEY,
issuer_name NVARCHAR(200) NOT NULL,
issuer_taxpayer_no NCHAR(20) NOT NULL,
issuer_phone NCHAR(20),
issuer_phone2 NCHAR(20),
issuer_fax NCHAR(20),
issuer_email NVARCHAR(50),
issuer_branch NVARCHAR(100),
issuer_add_line1 NVARCHAR(500) NOT NULL,
issuer_add_line2 NVARCHAR(500),
issuer_province NVARCHAR(200) NOT NULL,
issuer_postcode NVARCHAR(50) NOT NULL
)

CREATE TABLE Customer(
cust_id NCHAR(20) NOT NULL PRIMARY KEY,
cust_name NVARCHAR(200) NOT NULL,
cust_taxpayer_no NCHAR(20) NOT NULL,
cust_phone NCHAR(20),
cust_phone2 NCHAR(20),
cust_fax NCHAR(20),
cust_email NVARCHAR(50),
cust_branch NVARCHAR(100),
cust_add_line1 NVARCHAR(500) NOT NULL,
cust_add_line2 NVARCHAR(500),
cust_province NVARCHAR(200) NOT NULL,
cust_postcode NVARCHAR(50) NOT NULL
)

CREATE TABLE Receipt(
receipt_id NCHAR(20) NOT NULL PRIMARY KEY,
rec_type NVARCHAR(50) NOT NULL,
rec_issuedate DATE NOT NULL,
rec_duedate DATE,
rec_ref NCHAR(20), 
rec_receipt_no NCHAR(20), 
rec_category NVARCHAR(100),
rec_subtotal DECIMAL(21,5),
rec_discount DECIMAL(21,5),
rec_total DECIMAL(21,5),
rec_vat DECIMAL(21,5),
rec_net_total DECIMAL(21,5) NOT NULL,
rec_net_total_inwords NVARCHAR(500),
rec_note NVARCHAR(500),
rec_status NVARCHAR(100),
rec_new_subtotal DECIMAL(21,5),
rec_difference DECIMAL(21,5),
rec_image NVARCHAR(1000),
rec_form NVARCHAR(100),
rec_user_id NCHAR(20) FOREIGN KEY REFERENCES Users(user_id),
rec_issuer_id NCHAR(20) FOREIGN KEY REFERENCES Issuer(issuer_id),
rec_cust_id NCHAR(20) FOREIGN KEY REFERENCES Customer(cust_id),
rec_item_id NCHAR(20) FOREIGN KEY REFERENCES Item(item_id)
)