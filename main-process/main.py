import sys
import string
import re
import json
import datetime
from isort import file
import spacy
from spacy.tokens import doc

import OCR.googleOCR as gocr
import keyword_in_receipt as keyword
import Img_To_PDF as i2p
import JSON_To_CSV as j2c

# filename = "204"
# input_file = "receipt-example/receipt-image/" + filename + ".jpg"
# output_ocr = """Tax Invoice
# FROM
# TO
# Nitwarit Part., Ltd.
# Leang Mueng Ubon Service Part., Ltd.
# Branch No.: 11752
# Branch: HQ
# Waiwarit Wongsawangpanich
# 203 M. 7 Leang Mueng Road
# Jaeramae, Ubon Ratchathani 34000
# Thailand
# Saree Wongsawangpanich
# 181 M. 7 Leang Mueng Road
# Jaeramae, Ubon Ratchathani 34000
# Thailand
# nitwarit@gmail.com
# 0910011752
# saree.w@pttleangmueng.com
# Tel: 045-206-223
# Tax Registration Number
# 0343551000511
# Tax Registration Number
# 0343536001332
# Invoice No.: 2022010001
# Due:
# Feb 12th, 2022
# Invoice Date:
# Jan 29th, 2022
# 2022 
# Item
# HRS/QTY
# Rate
# Tax
# Subtotal
# NitroGen
# 1
# 2000.00
# VAT(7%)
# THB 2,000.00
# Accounting Software
# Invoice Summary
# Subtotal
# THB 2,000.00
# VAT(7%)
# USD 140.00
# Total
# THB 2,140.00"""
input_file = sys.argv[1]
output_ocr = gocr.detect_text(input_file)
output_ocr = output_ocr[0].description

# print(output_ocr)

# print(output_ocr[0].description)
# for text in output_ocr:
#     print(text.description)

output_lines = output_ocr.splitlines()
# print(output_lines)

issuer_company      = ""
issuer_branch       = ""
issuer_address1     = ""
issuer_address2     = ""
issuer_province     = ""
issuer_postcode     = ""
issuer_tax_id       = ""
issuer_tel          = ""
customer_company    = ""
customer_branch     = ""
customer_address1   = ""
customer_address2   = ""
customer_province   = ""
customer_postcode   = ""
customer_tax_id     = ""
customer_tel        = ""
invoice_no          = ""
issue_date          = ""
due_date            = ""
net_total           = 0
total               = 0
vat                 = 0

for line in output_lines: # Find company name
    for suffix in keyword.COMPANY_SUFFIX:
        for char in string.punctuation:
            temp_line = line.replace(char, "")

        if suffix.lower() in temp_line.lower():
            if issuer_company == "":
                issuer_company = line
            elif issuer_company in line:
                continue
            else:
                customer_company = line
                break

for line in output_lines: # Find date
    match_str = re.search(r'\d{1,2}[-/\.]\d{1,2}[-/\.]\d{4}', line.replace(" ", ""))
    if match_str != None:
        if issue_date == "":
            issue_date = match_str.group().replace(",", "")
            match_year = re.search(r'\d{4}', issue_date)
            issue_date = issue_date.replace(match_year.group(), "")
            match_day = re.search(r'\d{1,2}', issue_date)
            issue_date = issue_date.replace(match_day.group(), "")
            match_month = re.search(r'\d{1,2}', issue_date)
            if int(match_month.group()) > 12:
                date1 = datetime.date(int(match_year.group()), int(match_day.group()), int(match_month.group()))
            else:
                date1 = datetime.date(int(match_year.group()), int(match_month.group()), int(match_day.group()))
            issue_date = str(date1)
            
        else:
            due_date = match_str.group().replace(",", "")
            match_year = re.search(r'\d{4}', due_date)
            due_date = due_date.replace(match_year.group(), "")
            match_day = re.search(r'\d{1,2}', due_date)
            due_date = due_date.replace(match_day.group(), "")
            match_month = re.search(r'\d{1,2}', due_date)
            if int(match_month.group()) > 12:
                date2 = datetime.date(int(match_year.group()), int(match_day.group()), int(match_month.group()))
            else:
                date2 = datetime.date(int(match_year.group()), int(match_month.group()), int(match_day.group()))
            due_date = str(date2)
            if (date1 > date2):
                temp = issue_date
                issue_date = due_date
                due_date = temp
            break
    else:
        for i in range(len(keyword.MONTH)):
            month = keyword.MONTH[i]
            num_month = int(i/2) + 1;
            if month.lower() in line.lower():
                if issue_date == "":
                    issue_date = line.replace(",", "")
                    match_year = re.search(r'\d{4}', issue_date)
                    issue_date = line.replace(match_year.group(), "")
                    match_day = re.search(r'\d{1,2}', issue_date)
                    date1 = datetime.date(int(match_year.group()), num_month, int(match_day.group()))
                    issue_date = str(date1)
                    break
                else:
                    due_date = line.replace(",", "")
                    match_year = re.search(r'\d{4}', due_date)
                    due_date = line.replace(match_year.group(), "")
                    match_day = re.search(r'\d{1,2}', due_date)
                    date2 = datetime.date(int(match_year.group()), num_month, int(match_day.group()))
                    due_date = str(date2)
                    if (date1 > date2):
                        temp = issue_date
                        issue_date = due_date
                        due_date = temp
                    break
if (due_date == "" and issue_date != ""): # Find due date in case it's not provided
    year = date1.year
    month = date1.month + 6
    if month > 12:
        month = month - 12 
        year += 1
    if month == 2:
        day = 28
    else:
        day = 30

    date2 = datetime.date(year, month, day)
    due_date = str(date2)

for line in output_lines: # Find invoice_no, branch, tax, and tel
    for char in string.punctuation:
        if char == '#': continue
        line = line.lower().replace(char, "")
    match_tax = re.search(r'\d{13}', line)
    match_tel = re.search(r'[0,6]6*[1-9]\d{7,8}', line)

    if invoice_no == "" :
        splitword = ""
        if "invoice" in line:
            splitword = "invoice"
        elif "receipt" in line:
            splitword = "receipt"
        elif "order" in line:
            splitword = "order"

        if splitword != "":
            if splitword + " no" in line:
                temp = line.split(splitword + " no")
                invoice_no = temp[1].strip()
                output_ocr = output_ocr.replace(invoice_no, "", 1)
            elif splitword + " number" in line:
                temp = line.split(splitword + " number")
                invoice_no = temp[1].strip()
                output_ocr = output_ocr.replace(invoice_no, "", 1)
            elif splitword + " #" in line:
                temp = line.split(splitword + " #")
                invoice_no = temp[1].strip()
                output_ocr = output_ocr.replace(invoice_no, "", 1)
            elif splitword + "#" in line:
                temp = line.split(splitword + "#")
                invoice_no = temp[1].strip()
                output_ocr = output_ocr.replace(invoice_no, "", 1)

    if "branch" in line and (issuer_branch == "" or customer_branch == ""):
        if issuer_branch == "":
            if "hq" in line or "headquarter" in line:
                issuer_branch = "0"
            else:
                match_branch = re.search(r'\d+', line)
                if match_branch != None:
                    issuer_branch = match_branch.group()
                    output_ocr = output_ocr.replace(issuer_branch, "", 1)
        else:
            if "hq" in line or "headquarter" in line:
                customer_branch = "0"
            else:
                match_branch = re.search(r'\d+', line)
                if match_branch != None:
                    customer_branch = match_branch.group()
                    output_ocr = output_ocr.replace(customer_branch, "", 1)

    if match_tax != None and match_tax.group() not in invoice_no and (issuer_tax_id == "" or customer_tax_id == ""):
        if issuer_tax_id == "":
            issuer_tax_id = match_tax.group()
            output_ocr = output_ocr.replace(issuer_tax_id, "", 1)
        else:
            customer_tax_id = match_tax.group()
            output_ocr = output_ocr.replace(customer_tax_id, "", 1)

    if match_tel != None and match_tel.group() not in invoice_no and match_tel.group() not in issuer_tax_id and match_tel.group() not in customer_tax_id and (issuer_tel == "" or customer_tel == ""):
        if issuer_tel == "":
            issuer_tel = match_tel.group()
            output_ocr = output_ocr.replace(issuer_tel, "", 1)
        else:
            customer_tel = match_tel.group()
            output_ocr = output_ocr.replace(customer_tel, "", 1)

for line in output_lines: # Find address
    for ind in keyword.ADD1_IND:
        if issuer_address1 != "" and customer_address1 != "":
            break
        if ind.lower() in line.lower():
            match_address1 = re.search(r'\d+.+'+re.escape(ind)+r'.*', line, re.IGNORECASE)
            if match_address1 != None:
                if issuer_address1 == "":
                    issuer_address1 = match_address1.group().strip()
                else:
                    customer_address1 = match_address1.group().strip()

    for province in keyword.THAILAND_PROVINCE:
        if issuer_address2 != "" and customer_address2 != "":
            break
        if " "+province.lower()+" " in line.lower():
            match_address2 = re.search(r'.*'+re.escape(province)+r'.*\d{5}', line, re.IGNORECASE)
            if match_address2 != None:
                if issuer_address2 == "":
                    issuer_address2 = match_address2.group().strip()
                    issuer_province = province
                    issuer_address2 = issuer_address2.replace(province, "", 1)
                else:
                    customer_address2 = match_address2.group().strip()
                    customer_province = province
                    customer_address2 = customer_address2.replace(province, "", 1)

issuer_match_postcode = re.search(r'\d{5}', issuer_address2)
customer_match_postcode = re.search(r'\d{5}', customer_address2)
if issuer_match_postcode != None:
    issuer_postcode = issuer_match_postcode.group()
if customer_match_postcode != None:
    customer_postcode = customer_match_postcode.group()

issuer_address2 = issuer_address2.replace(issuer_postcode, "").strip()
customer_address2 = customer_address2.replace(customer_postcode, "").strip()

match_money = re.findall(r'\d+\.\d{1,2}', output_ocr.replace(",", ""))
for money in match_money: # Find net total
    fmoney = float(money)
    if net_total < fmoney:
        net_total = fmoney

vat = round(net_total - (net_total / 1.07), 2)
total = round(net_total - vat, 2)

if issuer_company == "": # Find issuer company in case it's not in the format
    nlp = spacy.load("en_core_web_sm")
    doc1 = nlp(output_ocr)
    for ent in doc1.ents:
        if (ent.label_ == "ORG" or ent.label_ == "PERSON") and (ent.text not in customer_company and ent.text not in issuer_address1 and 
        ent.text not in issuer_address2 and ent.text not in customer_address1 and ent.text not in customer_address2):
            issuer_company = ent.text
            break
if customer_company == "": # Find customer company in case it's not in the format
    nlp = spacy.load("en_core_web_sm")
    doc1 = nlp(output_ocr)
    for ent in doc1.ents:
        if (ent.label_ == "ORG" or ent.label_ == "PERSON") and (ent.text not in issuer_company and ent.text not in issuer_address1 and 
        ent.text not in issuer_address2 and ent.text not in customer_address1 and ent.text not in customer_address2):
            customer_company = ent.text
            break

filename = input_file.replace("P:\\My Code\\receipt-recognizer/public/upload/", "")

# print("Issuer Company:\t\t", issuer_company)
# print("Issuer Address 1:\t", issuer_address1)
# print("Issuer Address 2:\t", issuer_address2)
# print("Issuer Province:\t", issuer_province)
# print("Issuer Postcode:\t", issuer_postcode)
# print("Issuer Tax ID:\t\t", issuer_tax_id)
# print("Issuer Tel:\t\t", issuer_tel, "\n")
# print("Customer Company:\t", customer_company)
# print("Customer Address 1:\t", customer_address1)
# print("Customer Address 2:\t", customer_address2)
# print("Customer Province:\t", customer_province)
# print("Customer Postcode:\t", customer_postcode)
# print("Customer Tax ID:\t", customer_tax_id)
# print("Customer Tel:\t\t", customer_tel, "\n")
# print("Issue Date:\t\t", issue_date)
# print("Due Date:\t\t", due_date)
# print("Total:\t\t\t", total)
# print("Vat:\t\t\t", vat)

python_output = {
    "issuer_name"       : issuer_company,
    "issuer_branch"     : issuer_branch,
    "issuer_tax_id"     : issuer_tax_id,
    "issuer_phone1"     : issuer_tel,
    "issuer_address1"   : issuer_address1,
    "issuer_address2"   : issuer_address2,
    "issuer_province"   : issuer_province,
    "issuer_postcode"   : issuer_postcode,
    "cust_name"         : customer_company,
    "cust_branch"       : customer_branch,
    "cust_tax_id"       : customer_tax_id,
    "cust_phone1"       : customer_tel,
    "cust_address1"     : customer_address1,
    "cust_address2"     : customer_address2,
    "cust_province"     : customer_province,
    "cust_postcode"     : customer_postcode,
    "rec_receipt_no"    : invoice_no,
    "rec_issuedate"     : issue_date,
    "rec_duedate"       : due_date,
    "rec_total"         : total,
    "rec_vat"           : vat,
    "rec_net_total"     : net_total,
    "rec_image"         : "/upload/" + filename
}

json_output = json.dumps(python_output)
print(json_output)

i2p.convertImgToPDF(filename)

filename = filename.replace(".jpg", "")
filename = filename.replace(".png", "")
with open("./public/json/" + filename + ".json", "w") as outfile:
    outfile.write("[" + json_output + "]")

j2c.convertJsonToCSV(filename)
