import os
import json
import re
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from google import genai
from google.genai import types
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="SpecForge Enterprise Engine")

# Enable CORS so your React frontend can communicate safely
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Gemini Client with your free API key or direct string fallback
api_key = os.getenv("GEMINI_API_KEY") or "YOUR_ACTUAL_GEMINI_KEY_HERE"
client = genai.Client(api_key=api_key)

class GenerationRequest(BaseModel):
    prompt: str

@app.post("/generate")
async def generate_requirements(request: GenerationRequest):
    try:
        response = client.models.generate_content(
            model='gemini-2.5-flash',
            contents=f"Build a complete enterprise software architecture analysis for: {request.prompt}",
            config=types.GenerateContentConfig(
                system_instruction=(
                    "You are an expert enterprise systems architect. You must respond with a raw JSON object containing exactly these text keys:\n"
                    "- 'project_title': A string project name\n"
                    "- 'srs_executive_summary': A detailed text system summary\n"
                    "- 'flowchart_mermaid_code': Valid 'graph TD' mermaid code layout. Wrap descriptive text in double quotes inside nodes.\n"
                    "- 'cost_estimation': An array of objects, each with 'category', 'estimated_monthly_cost_usd' (a number), and 'justification'\n"
                    "- 'load_analysis': An array of objects, each with 'tier', 'expected_requests_per_second' (a number), and 'recommended_infrastructure'\n"
                    "- 'suggested_source_code': An array of objects, each with 'layer', 'technology_suggested', and 'sample_source_code_template'\n\n"
                    "Output ONLY the raw JSON string. Do not wrap in markdown or backticks."
                ),
                responseMimeType="application/json"
            ),
        )
        
        # Clean up any accidental markdown blocks that Gemini might add
        clean_text = response.text.strip()
        clean_text = re.sub(r'^```json\s*', '', clean_text)
        clean_text = re.sub(r'\s*```$', '', clean_text)
        
        # Parse text directly into a flexible dictionary to prevent Pydantic crashes
        return json.loads(clean_text)

    except Exception as e:
        print(f"ERROR CAUGHT IN ENGINE LAYER: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))