from isort import file
import numpy as np
import cv2
import matplotlib.pyplot as plt
import pytesseract
import re


from pytesseract import Output
from pytesseract.pytesseract import get_languages

def plot_rgb(image):
    plt.figure(figsize=(16,10))
    return plt.imshow(cv2.cvtColor(image, cv2.COLOR_BGR2RGB))

def plot_gray(image):
    plt.figure(figsize=(16,10))
    return plt.imshow(image, cmap='Greys_r')

def find_amounts(text):
    amounts = re.findall("(?:\d{1,3},)*\d+\.\d{2}", text)
    amounts = [amount.replace(",", "") for amount in amounts]
    floats = [float(amount) for amount in amounts]
    unique = list(dict.fromkeys(floats))
    return unique

def detect_text(file_name):
    image = cv2.imread(file_name, cv2.IMREAD_GRAYSCALE) 
    plot_gray(image)
    # plt.show()

    # print(get_languages())
    # d = pytesseract.image_to_data(image, config=r'-l eng --psm 6', output_type=Output.DICT)
    # n_boxes = len(d['level'])
    # boxes = cv2.cvtColor(image.copy(), cv2.COLOR_BGR2RGB)
    # for i in range(n_boxes):
    #     (x, y, w, h) = (d['left'][i], d['top'][i], d['width'][i], d['height'][i])    
    #     boxes = cv2.rectangle(boxes, (x, y), (x + w, y + h), (0, 255, 0), 2)
        
    # plot_rgb(boxes)
    # plt.show()

    extracted_text = pytesseract.image_to_string(image, config=r'-l eng --psm 6')
    output = []
    token = extracted_text.split()
    output.extend(token)
    plt.close('all')
    return output

    # amounts = find_amounts(extracted_text)

    # print(amounts)
    # print("Max:", max(amounts))

# file_name = "receipt-example/receipt-image/2.jpg"  #"./output/part-1/result.png"
# output = detect_text(file_name)
# for text in output:
#     print(text)