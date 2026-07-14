import nltk

# nltk.download('punkt')
# nltk.download("stopwords")
# nltk.download('averaged_perceptron_tagger')
# nltk.download('wordnet')
# nltk.download("maxent_ne_chunker")
# nltk.download("words")

from nltk.corpus import stopwords
from nltk.stem import PorterStemmer, WordNetLemmatizer
from nltk.tag import pos_tag
from nltk.tokenize import sent_tokenize, word_tokenize

# example_string = """
# John Smith
# 4490 Oak Drive Albany, NY 12210
# BILL TO
# SHIP TO
# INVOICE #
# INT-001
# Jessie M Horne
# 4312 Wood Road New York, NY 10031
# Jessie M Horne
# 2019 Redbud Drive New York, NY 10011
# INVOICE DATE
# 11/02/2019
# P.O.#
# 2412/2019
# DUE DATE
# 26/02/2019
# Invoice Total
# $204.75
# QTY
# DESCRIPTION
# UNIT PRICE
# AMOUNT
# 1
# Front and rear brake cables
# 100.00
# 100.00
# 2
# New set of pedal arms
# 25.00
# 50.00
# 3
# Labor 3hrs
# 15.00
# 45.00
# Subtotal
# 195.00
# Sales Tax 5.0%
# 9.75
# TERMS & CONDITIONS
# Payment is due within 15 days
# Name
# fBank
# Account number: 1234567890
# Routing: 098765432"""

# token = word_tokenize(example_string)
# stop_words = set(stopwords.words("english"))
# filtered_list = []
# for word in token:
#     if word.casefold() not in stop_words:
#         filtered_list.append(word)

# stemmer = PorterStemmer()
# stemmed_words = [stemmer.stem(word) for word in token]

# lemmatizer = WordNetLemmatizer()
# lemmatized_words = [lemmatizer.lemmatize(word) for word in stemmed_words]

# words_pos_tag = pos_tag(stemmed_words)

# tree = nltk.ne_chunk(words_pos_tag, binary=True)


def extract_ne(quote):
    words = word_tokenize(quote)
    tags = nltk.pos_tag(words)
    tree = nltk.ne_chunk(tags)
    # tree.draw()
    output = []
    for t in tree:
        if hasattr(t, "label"):
            text = " ".join(i[0] for i in t)
            output.append([text, t.label()])
    return output

# text = """Tax Invoice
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
# 2022-02-12
# Invoice Date:
# Jan 29th, 2022
# 2022-01-29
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
 
# output = extract_ne(text)
# print(output)