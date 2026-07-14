# import module
from pdf2image import convert_from_path
from scipy import rand
from sklearn.feature_extraction import image

poppler_path = r"P:\\poppler-22.01.0\\Library\\bin"

def convertPdf2Jpg(path, filename):
    # Store Pdf with convert_from_path function
    images = convert_from_path(path ,poppler_path=poppler_path)
    
    if (len(images) == 1):
        images[0].save(filename + '.jpg', 'JPEG')
    else:
        for i in range(len(images)):
            # Save pages as images in the pdf
            images[i].save(filename + '_' + str(i) + '.jpg', 'JPEG')

# path = "receipt-example\\receipt-image\\1.pdf"
# filename = "receipt-example\\receipt-image\\1"

for i in range(19, 20):
    path = "receipt-example\\receipt-image\\pdf\\" + str(i) + ".pdf"
    filename = "receipt-example\\receipt-image\\" + str(i)
    convertPdf2Jpg(path, filename)