# from sklearn.metrics import confusion_matrix
# from pathlib import Path
import spacy
# from spacy.tokens import doc

# text = """
# Sarun Makaraabhiromya
# Pattarakrit Rattanukul
# Natchanon Thanawaree
# Waiwarit Wongsawangpanich
# Kanrawee Chiamsakul
# Worameth Siritanakorn
# Phonarnun Tatiyamaneekul
# dog cat 
# Wisanukorn Niyomthai
# Natthaporn Kobkulkalyakorn
# Pumipat Watanakulcharus
# Wongchanok Devakula Na Ayudhya
# Hathaichanok Potivara
# Thanaporn Puengpipattrakool
# Supitchaya Dreematurakul
# not a person
# Vidchayada Chaisangkha
# Varisara Janmatakulwat
# Ekaphat Seamthong
# Jirachaya Wongsuppakarn
# Rungsimun Manasboonpermpool
# Wipada Kaewthong 
# V Condo
# Chansida Makaranond
# Thipwara Karphondee
# Mangkhales Ngamjaruskotchakorn
# Pimolporn Malsuthi
# Piraya Chantip
# Ornpicha Arunsangsil
# Mahidol University
# Thailand only
# Ipad mini
# Samsung Galaxy
# Apple Watch 4
# Laundry Cloth
# Smart TV
# Bathroom
# Check your key
# Logitech Keyboard
# Cooler Master Mouse
# Eric Clapton
# Bob Marley
# Jeff Johansan
# Meg Thomas
# Nea Karlsson
# Mikaela Reid
# Williams Bill Overbeck
# Claudette Morel
# Feng Min
# Jonah Vasquez
# Yunjin Lee
# Yui Kimura
# """

# output_dir=Path("P:\\My Code\\receipt-recognizer\\NLP\\train") 
# nlp = spacy.load(output_dir) #"en_core_web_sm"

# doc1 = nlp(text)

# y_pred = []
# x = 1
# for ent in doc1.ents:
#     print(str(x) + ": " + ent.text, ent.label_) #ent.start_char, ent.end_char,
#     x += 1
#     if(ent.label_ == "PERSON"):
#         y_pred.append(1)
#     else:
#         y_pred.append(0)

# y_true = [1,1,1,1,1,1,1,0,1,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1]
# print(y_pred)
# print(y_true)

# # cm = confusion_matrix(y_true, y_pred)
# # print(cm)

# # tn, fp, fn, tp = cm.ravel()
# # print("True Negative: " + str(tn))
# # print("False Possitive: " + str(fp))
# # print("False Negative: " + str(fn))
# # print("True Possitive: " + str(tp))
# # print(tn, fp, fn, tp)

from spacy.scorer import Scorer

# Default scoring pipeline
scorer = Scorer()

# Provided scoring pipeline
nlp = spacy.load("en_core_web_sm")
scorer = Scorer(nlp)
print(scorer)

# scores = Scorer.score_spans(examples, "ents")
# print(scores["ents_f"])