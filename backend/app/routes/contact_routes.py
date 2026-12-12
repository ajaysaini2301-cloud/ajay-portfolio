
import re

from flask import Blueprint, request, jsonify
from app.services.contact_service import save_contact_message


# Create Blueprint
contact_bp = Blueprint("contact", __name__)

CATEGORIES = {
    "Website & Online Presence",
    "Business Management",
    "WhatsApp & Communication Automation",
    "AI Chatbots & AI Agents",
    "Business Workflow Automation",
    "Website & Business Audit",
}
CONTACT_METHODS = {"Email", "Phone", "WhatsApp"}


def validate_contact_data(data):
    """Validate contact form input."""

    required_fields = [
        "full_name",
        "email",
        "subject",
        "message"
    ]

    # Check required fields
    for field in required_fields:
        if field not in data or not isinstance(data[field], str):
            return f"{field} is required."

        if not data[field].strip():
            return f"{field} cannot be empty."

    full_name = data["full_name"].strip()
    email = data["email"].strip()
    subject = data["subject"].strip()
    message = data["message"].strip()

    # Name validation
    if len(full_name) > 100:
        return "Name cannot exceed 100 characters."

    if not any(character.isalpha() for character in full_name):
        return "Name must include letters."

    # Email validation
    if len(email) > 255 or not re.fullmatch(
        r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}",
        email
    ):
        return "Please enter a valid email address."

    # Subject validation
    if len(subject) > 200:
        return "Subject cannot exceed 200 characters."

    # Message validation
    if len(message) < 10:
        return "Message must contain at least 10 characters."

    has_category = "category" in data
    category = data.get("category", subject).strip() if isinstance(data.get("category", subject), str) else ""
    solution = data.get("solution", "" if has_category else "General inquiry")
    phone = data.get("phone", "")
    business_name = data.get("business_name", "")
    project_budget = data.get("project_budget", "")
    contact_method = data.get("preferred_contact_method", "Email")

    if has_category and category not in CATEGORIES:
        return "Please choose a valid problem category."
    if not isinstance(solution, str) or not solution.strip() or len(solution.strip()) > 160:
        return "Please choose a solution."
    if not isinstance(phone, str) or len(phone) > 32:
        return "Phone number cannot exceed 32 characters."
    if phone.strip() and not re.fullmatch(r"[+\d][\d\s().-]{5,28}\d", phone.strip()):
        return "Please enter a valid phone number."
    if not isinstance(business_name, str) or len(business_name.strip()) > 160:
        return "Business name cannot exceed 160 characters."
    if not isinstance(project_budget, str) or len(project_budget.strip()) > 100:
        return "Project budget cannot exceed 100 characters."
    if not isinstance(contact_method, str) or contact_method not in CONTACT_METHODS:
        return "Please choose a valid preferred contact method."
    if contact_method in {"Phone", "WhatsApp"} and not phone.strip():
        return "Enter a phone number for your preferred contact method."

    return None


@contact_bp.route("/api/contact", methods=["POST"])
def create_contact():

    try:
        # Receive JSON data
        data = request.get_json(silent=True)

        if not isinstance(data, dict):
            return jsonify({
                "success": False,
                "message": "Invalid JSON request."
            }), 400

        # Validate data
        validation_error = validate_contact_data(data)

        if validation_error:
            return jsonify({
                "success": False,
                "message": validation_error
            }), 400

        # Clean input data
        clean_data = {
            "full_name": data["full_name"].strip(),
            "email": data["email"].strip(),
            "subject": data["subject"].strip(),
            "message": data["message"].strip(),
            "category": data.get("category", data["subject"]).strip(),
            "solution": data.get("solution", "" if "category" in data else "General inquiry").strip(),
            "phone": data.get("phone", "").strip() or None,
            "business_name": data.get("business_name", "").strip() or None,
            "project_budget": data.get("project_budget", "").strip() or None,
            "preferred_contact_method": data.get("preferred_contact_method", "Email")
        }

        # Save message in PostgreSQL
        saved_message = save_contact_message(clean_data)

        return jsonify({
            "success": True,
            "message": "Your message has been sent successfully.",
            "data": saved_message
        }), 201

    except Exception as error:
        print(f"Contact API Error: {error}")

        return jsonify({
            "success": False,
            "message": "Something went wrong. Please try again later."
        }), 500
