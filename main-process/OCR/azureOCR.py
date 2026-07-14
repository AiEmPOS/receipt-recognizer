from azure.cognitiveservices.vision.computervision import ComputerVisionClient
from azure.cognitiveservices.vision.computervision.models import OperationStatusCodes
from msrest.authentication import CognitiveServicesCredentials

import time

import key


def detect_text(read_image_url):
    '''
    Authenticate
    Authenticates your credentials and creates a client.
    '''
    subscription_key = key.subscription_key1
    endpoint = key.endpoint

    computervision_client = ComputerVisionClient(endpoint, CognitiveServicesCredentials(subscription_key))

    # print("===== Read File - remote =====")
    # Get an image with text
    # read_image_url = "https://raw.githubusercontent.com/AiEmPOS/receipt-image/main/1.jpg"    #"https://raw.githubusercontent.com/MicrosoftDocs/azure-docs/master/articles/cognitive-services/Computer-vision/Images/readsample.jpg"

    # Call API with URL and raw response (allows you to get the operation location)
    read_response = computervision_client.read(read_image_url,  raw=True)

    # Get the operation location (URL with an ID at the end) from the response
    read_operation_location = read_response.headers["Operation-Location"]
    # Grab the ID from the URL
    operation_id = read_operation_location.split("/")[-1]

    # Call the "GET" API and wait for it to retrieve the results 
    while True:
        read_result = computervision_client.get_read_result(operation_id)
        if read_result.status not in ['notStarted', 'running']:
            break
        time.sleep(1)

    output = []
    # Print the detected text, line by line
    if read_result.status == OperationStatusCodes.succeeded:
        for text_result in read_result.analyze_result.read_results:
            for line in text_result.lines:
                token = line.text.split()
                output.extend(token)
                # print(line.bounding_box)
    return output

# url = "https://raw.githubusercontent.com/AiEmPOS/receipt-image/main/1.jpg"
# print(detect_text(url))