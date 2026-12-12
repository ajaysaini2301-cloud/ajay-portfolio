import os
import sys
from unittest.mock import patch

BACKEND_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, BACKEND_DIR)

from app import create_app


def test_customer_inquiry_is_saved_with_structured_fields():
    app = create_app()
    client = app.test_client()
    payload = {
        "full_name": "Zoë Example",
        "email": "zoe@example.com",
        "subject": "Website & Online Presence",
        "category": "Website & Online Presence",
        "solution": "Business Website",
        "message": "I need a site for my business.",
        "phone": "+91 70140 15155",
        "business_name": "Example Studio",
        "project_budget": "Discuss after consultation",
        "preferred_contact_method": "WhatsApp",
    }

    with patch("app.routes.contact_routes.save_contact_message", return_value={"id": 12}):
        response = client.post("/api/contact", json=payload)

    assert response.status_code == 201
    assert response.get_json()["success"] is True


def test_customer_inquiry_requires_a_solution():
    app = create_app()
    response = app.test_client().post("/api/contact", json={
        "full_name": "Ajay Saini",
        "email": "ajay@example.com",
        "subject": "Website & Online Presence",
        "category": "Website & Online Presence",
        "message": "I need a business website.",
    })

    assert response.status_code == 400


def test_legacy_contact_payload_remains_accepted():
    app = create_app()
    payload = {
        "full_name": "Ajay Saini",
        "email": "ajay@example.com",
        "subject": "General question",
        "message": "I would like to ask about your work.",
    }
    with patch("app.routes.contact_routes.save_contact_message", return_value={"id": 13}):
        response = app.test_client().post("/api/contact", json=payload)

    assert response.status_code == 201
