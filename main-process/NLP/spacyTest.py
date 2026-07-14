from pathlib import Path
import spacy
from spacy.tokens import doc

text = """TAX
INVOICE
Omondi Co., Ltd.
From
То
Omondi Co., Ltd.
37/206 Moo5, Ladplakao Road,
Morgan Maxwell
148 Charan Sanitwong 86/1 Alley,
Khwaeng Anusawari, Khet Bang Khen,
Khwaeng Bang Ao, Khet Bang Phlat,
Bangkok, 10220
Krung Thep Maha Nakhon 10700
Branch: 00212
Branch: 56710
091-7456811
089-1751948
Tax No: 8420294502708
Tax No: 8182347552737
Invoice Number: 1100091124
Invoice Date: 15 December 2021
ITEM DESCRIPTION
PRICE
Magazine Design
THB 50
Proposal Design
THB 70
Brochure Design
THB 30
Letterhead Design
THB 20
Subtotal:
Таx (7%):
THB 170
THB 11.9
Net-Total
THB 181.9"""

output_dir=Path("P:\\My Code\\receipt-recognizer\\main-process\\NLP\\train") 
nlp = spacy.load(output_dir) #"en_core_web_sm"

doc1 = nlp(text)
print("size: " + str(len(doc1.ents)))

for ent in doc1.ents:
    print(ent.text + " " + ent.label_) #ent.start_char, ent.end_char,