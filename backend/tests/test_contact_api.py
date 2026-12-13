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


def _new_payload(**overrides):
    payload = {
        "full_name": "Asha Verma", "contact_info": "asha@example.com",
        "category": "Website Development", "project_type": "Doctor Profile Website",
        "budget": "", "requirement": "I need a simple website for my clinic.",
    }
    payload.update(overrides)
    return payload


def _post(payload):
    app = create_app()
    with patch("app.routes.contact_routes.save_contact_message", return_value={"id": 1}) as save:
        response = app.test_client().post("/api/contact", json=payload)
    return response, save


def test_new_inquiry_with_email_is_saved():
    response, save = _post(_new_payload())
    assert response.status_code == 201
    saved = save.call_args[0][0]
    assert saved["email"] == "asha@example.com" and saved["phone"] is None


def test_new_inquiry_with_phone_only_is_saved():
    response, save = _post(_new_payload(contact_info="+91 70140 15155"))
    assert response.status_code == 201
    saved = save.call_args[0][0]
    assert saved["email"] is None and saved["phone"] == "+91 70140 15155"


def test_new_inquiry_rejects_invalid_input():
    for bad in (_new_payload(full_name=""), _new_payload(contact_info="nope"),
                _new_payload(category="Unknown"), _new_payload(project_type="Nope"),
                _new_payload(requirement="  ")):
        response, save = _post(bad)
        assert response.status_code == 400 and response.get_json()["success"] is False
        save.assert_not_called()
