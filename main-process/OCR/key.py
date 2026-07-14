import os

subscription_key1 = os.environ.get("AZURE_CV_KEY1")
subscription_key2 = os.environ.get("AZURE_CV_KEY2")
region = os.environ.get("AZURE_CV_REGION", "southeastasia")
endpoint = os.environ.get("AZURE_CV_ENDPOINT")