import personDataset
import addressDataset
import finalDataset

TRAIN_DATA = []

# TRAIN_DATA.extend(personDataset.PERSON_DATASET)
# TRAIN_DATA.extend(addressDataset.ADDRESS_DATASET)
TRAIN_DATA.extend(finalDataset.FINAL_DATASET3)

print("Size of dataset: " + str(len(TRAIN_DATA)))
# print(TRAIN_DATA)