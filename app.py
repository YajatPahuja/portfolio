import json
import os
from fastapi import FastAPI, Request
from fastapi.responses import FileResponse, HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
STATIC_DIR = os.path.join(BASE_DIR, "static")
TEMPLATES_DIR = os.path.join(BASE_DIR, "templates")
DATA_PATH = os.path.join(BASE_DIR, "data.json")

app = FastAPI(title="Yajat Pahuja — Portfolio")
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")
templates = Jinja2Templates(directory=TEMPLATES_DIR)


def load_data() -> dict:
    with open(DATA_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


@app.get("/", response_class=HTMLResponse)
async def home(request: Request):
    data = load_data()
    resume_exists = os.path.exists(os.path.join(STATIC_DIR, "resume.pdf"))
    return templates.TemplateResponse(
        request=request,
        name="index.html",
        context={"data": data, "resume_exists": resume_exists},
    )


@app.get("/resume")
async def resume():
    pdf_path = os.path.join(STATIC_DIR, "resume.pdf")
    if os.path.exists(pdf_path):
        return FileResponse(pdf_path, media_type="application/pdf", filename="Yajat_Pahuja_Resume.pdf")
    return HTMLResponse(
        "<h3>Resume PDF not uploaded yet.</h3><p>Drop <code>resume.pdf</code> into <code>static/resume.pdf</code>.</p>",
        status_code=404,
    )
