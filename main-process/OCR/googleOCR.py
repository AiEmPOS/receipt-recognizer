from cgi import test
from google.cloud import vision
import io
import os

# GOOGLE_APPLICATION_CREDENTIALS must point at a local, gitignored service
# account key file (see .env.example). It is intentionally not set here.

def detect_text(path):
    """Detects text in the file."""
    client = vision.ImageAnnotatorClient()

    with io.open(path, 'rb') as image_file:
        content = image_file.read()

    image = vision.Image(content=content)

    response = client.text_detection(image=image)
    texts = response.text_annotations

    # print('Texts:')

    # for text in texts:
    #     print(text.description)    # print('\n"{}"'.format(text.description))

        # vertices = (['({},{})'.format(vertex.x, vertex.y)
        #             for vertex in text.bounding_poly.vertices])

        # print('bounds: {}'.format(','.join(vertices)))

    if response.error.message:
        raise Exception(
            '{}\nFor more info on error messages, check: '
            'https://cloud.google.com/apis/design/errors'.format(
                response.error.message))

    return texts

# file_name = "receipt-example/receipt-image/19.jpg"
# output = detect_text(file_name)
# for text in output:
#     print(text.description)