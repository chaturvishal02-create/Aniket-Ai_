
import os
from dotenv import load_dotenv
from google import genai

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    print("API KEY NOT FOUND!")
    exit()

client = genai.Client(api_key=api_key)

try:
    print("Connecting to Gemini AI...")

    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents="Hello! Introduce yourself."
    )

    print("\nSUCCESS! GEMINI CONNECTED!")
    print(response.text)

except Exception as e:
    print("ERROR:", e)
