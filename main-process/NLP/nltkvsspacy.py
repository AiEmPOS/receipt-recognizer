import json
import spacy
import nlp
import re
import os
from pathlib import Path
from tqdm import tqdm

import finalDataset as fdata

for x in range(2):
    spacy_tp = 0
    spacy_fp = 0
    spacy_fn = 0
    spacy_tn = 0

    nltk_tp = 0
    nltk_fp = 0
    nltk_fn = 0
    nltk_tn = 0

    # output_dir=Path("P:\\My Code\\receipt-recognizer\\main-process\\NLP\\train")
    ner_spacy = spacy.load("en_core_web_sm")

    print("dataset: " + str(x+1))
    if x == 0:
        dataset = fdata.FINAL_DATASET1
    else:
        dataset = fdata.FINAL_DATASET2

    dataset_size = int(len(dataset))
    for i in tqdm(range(dataset_size)):
        text = dataset[i][0]
        entity = json.dumps(dataset[i][1])

        match_index = re.findall(r'\d+', entity)
        start_index = int(match_index[0])
        end_index = int(match_index[1])

        person_string = text[start_index:end_index]

        doc1 = ner_spacy(text)
        for ent in doc1.ents:
            if (ent.label_ == "PERSON"):
                if(ent.text == person_string):
                    spacy_tp += 1
                elif(ent.text in person_string):
                    spacy_tp += 0.5
                else:
                    spacy_fp += 1
            else:
                if(ent.text == person_string):
                    spacy_fn += 1
                else:
                    spacy_tn += 1
        if(len(doc1.ents) == 0):
            spacy_fn += 1
            
        ner_nltk = nlp.extract_ne(text)
        for ent in ner_nltk:
            if (ent[1] == "PERSON"):
                if(ent[0] == person_string):
                    nltk_tp += 1
                elif(ent[0] in person_string):
                    nltk_tp += 0.5
                else:
                    nltk_fp += 1
            else:
                if(ent[0] == person_string):
                    nltk_fn += 1
                else:
                    nltk_tn += 1
        if(len(ner_nltk) == 0):
            spacy_fn += 1

    print("\nSpacy Result:")
    print("\tTrue  Negative:\t" + str(spacy_tn))
    print("\tFalse Positive:\t" + str(spacy_fp))
    print("\tFalse Negative:\t" + str(spacy_fn))
    print("\tTrue  Positive:\t" + str(int(spacy_tp)) + "\n")
    print("\tPrecision:\t" + str(spacy_tp/(spacy_tp+spacy_fp)))
    print("\tRecall:\t\t" + str(spacy_tp/(spacy_tp+spacy_fn)))
    print("\tAccuracy:\t" + str((spacy_tp+spacy_tp)/(spacy_tp+spacy_fp+spacy_tp+spacy_fn)))

    print("\nNLTK Result:")
    print("\tTrue  Negative:\t" + str(nltk_tn))
    print("\tFalse Positive:\t" + str(nltk_fp))
    print("\tFalse Negative:\t" + str(nltk_fn))
    print("\tTrue  Positive:\t" + str(int(nltk_tp)) + "\n")
    print("\tPrecision:\t" + str(nltk_tp/(nltk_tp+nltk_fp)))
    print("\tRecall:\t\t" + str(nltk_tp/(nltk_tp+nltk_fn)))
    print("\tAccuracy:\t" + str((nltk_tp+nltk_tp)/(nltk_tp+nltk_fp+nltk_tp+nltk_fn)))
