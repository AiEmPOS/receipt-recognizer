INSERT INTO Users
VALUES ("u6188045", "Waiwarit", "Wongsawangpanich", "waiwarit.wog@student.mahidol.edu", "0918356199", "u6188045", "" );

INSERT INTO Issuer
VALUES ("IS-00001", "Example Supplier Company", "1234567890123", "02123455", NULL, NULL, NULL, "HQ", "12/34 example road example district,", "example sub-district", "N/A", "12345");

INSERT INTO Customer
VALUES ("CU-00001", "Example Customer Company", "1234567890124", "02123456", NULL, NULL, NULL, NULL, "12/35 example road example district,", "example sub-district", "N/A", "12345");

INSERT INTO Receipt
VALUES ("RE-00001", "Full Tax Invoice", "2021-10-15", "2021-10-30", NULL, "INV-20211012-0001", "Raw Material", 27776.25, 0, 27776.25, 1944.34, 29720.59, "สองหมื่นเก้าพันเจ็ดร้อยยี่สิบบาทห้าสิบเก้าสตางค์", NULL, "paid", 0, 0, "Image/TaxInvoice.png", NULL, "u6188045", "IS-00001", "CU-00001");

INSERT INTO Item
VALUES ("IT-00001", 1, "Example Product", 12345, 2.25, 27776.25, "RE-00001");

INSERT INTO Issuer
VALUES ("IS-2", "Nitwarit Part., Ltd.", "0343551000511", "0910011752", NULL, NULL, NULL, "0", "203 M. 7 Leang Mueng Road", "Jaeramae,", "Ubon Ratchathani", "34000");

INSERT INTO Customer
VALUES ("CU-2", "Leang Mueng Ubon Service Part., Ltd.", "0343536001332", "045206223", NULL, NULL, NULL, "0", "181 M. 7 Leang Mueng Road", "Jaeramae,", "Ubon Ratchathani", "34000");

INSERT INTO Receipt
VALUES ("RE-00003", "Full Tax Invoice", "2022-01-29", "2022-02-12", NULL, "2022010001", "", 2000.00, 0, 2000.00, 140.00, 2140.00, "", NULL, "paid", 0, 0, "upload/203.jpg", NULL, "u6188045", "IS-2", "CU-2");

INSERT INTO Item
VALUES ("IT-2", 1, "NitroGen", 1, 2000, 2000, "RE-00003");