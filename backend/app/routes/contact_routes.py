import re

from flask import Blueprint, jsonify, request

from app.services.contact_service import save_contact_message

contact_bp = Blueprint("contact", __name__)

PROJECT_TYPES = {
    "Something Else": ["Something else"],
    "Website Development": ["Business Website", "Industry-specific Website", "Personal Website", "Doctor Profile Website", "Landing Page", "Portfolio Website", "WordPress Website", "Custom Coded Website", "Website Redesign"],
    "Web Application & SaaS Development": ["Custom Web Application", "SaaS Product Development", "Business Web Application", "Admin Panel", "Customer Portal", "Custom Software Development"],
    "Backend & API Solutions": ["REST API Development", "API Integration", "Third-party API Integration", "Backend Development", "API Bug Fixing", "Existing API Improvement"],
    "Business Software & Data Management": ["Customer Management Software", "Billing Software", "Inventory Management Software", "Data Management Software", "Custom Business Management Software", "Database-related Solutions"],
    "Automation Solutions": ["Business Workflow Automation", "WhatsApp Automation", "Email Automation", "Appointment Reminders", "Payment Reminders", "Data Automation", "Customer Follow-up Automation"],
    "Chatbot Development": ["WhatsApp Chatbot", "Website Chatbot", "AI Chatbot", "Customer Support Chatbot", "Business Chatbot"],
    "AI Agent Development": ["Custom AI Agent", "Business AI Agent", "Customer Support Agent", "AI Workflow Integration", "Existing AI Agent Improvement"],
    "Website & Software Maintenance": ["Website Bug Fixing", "Web Application Bug Fixing", "WordPress Error Fixing", "Responsive Design Fixing", "Website Speed Improvement", "Existing Software Improvement"],
}
LEGACY_CATEGORIES = {
    "Website & Online Presence", "Business Management", "WhatsApp & Communication Automation",
    "AI Chatbots & AI Agents", "Business Workflow Automation", "Website & Business Audit",
}
EMAIL_PATTERN = re.compile(r"^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$")
PHONE_PATTERN = re.compile(r"^[+\d][\d\s().-]{5,28}\d$")


def validate_new_inquiry(data):
    fields = ("full_name", "contact_info", "category", "project_type", "requirement")
    for field in fields:
        if not isinstance(data.get(field), str) or not data[field].strip():
            return f"{field.replace('_', ' ').capitalize()} is required."
    name = data["full_name"].strip()
    contact = data["contact_info"].strip()
    category = data["category"].strip()
    project_type = data["project_type"].strip()
    requirement = data["requirement"].strip()
    if len(name) > 100 or not any(char.isalpha() for char in name):
        return "Please enter a valid name (up to 100 characters)."
    if len(contact) > 255 or not (EMAIL_PATTERN.fullmatch(contact) or PHONE_PATTERN.fullmatch(contact)):
        return "Enter a valid email address or phone number."
    if category not in PROJECT_TYPES:
        return "Please choose a valid service category."
    if project_type not in PROJECT_TYPES[category] and project_type != "Something else":
        return "Please choose a valid project type."
    budget = data.get("budget", "")
    if not isinstance(budget, str) or len(budget.strip()) > 100:
        return "Budget cannot exceed 100 characters."
    if len(requirement) > 5000:
        return "Requirement cannot exceed 5000 characters."
    return None


def validate_legacy_inquiry(data):
    for field in ("full_name", "email", "subject", "message"):
        if not isinstance(data.get(field), str) or not data[field].strip():
            return f"{field} is required."
    if len(data["full_name"].strip()) > 100:
        return "Name cannot exceed 100 characters."
    if len(data["email"].strip()) > 255 or not EMAIL_PATTERN.fullmatch(data["email"].strip()):
        return "Please enter a valid email address."
    if len(data["subject"].strip()) > 200:
        return "Subject cannot exceed 200 characters."
    if len(data["message"].strip()) < 10:
        return "Message must contain at least 10 characters."
    has_category = "category" in data
    category = data.get("category", data["subject"])
    if not isinstance(category, str) or (has_category and category.strip() not in LEGACY_CATEGORIES):
        return "Please choose a valid problem category."
    solution = data.get("solution", "" if has_category else "General inquiry")
    if not isinstance(solution, str) or not solution.strip() or len(solution.strip()) > 160:
        return "Please choose a solution."
    phone = data.get("phone", "")
    if not isinstance(phone, str) or len(phone) > 32 or (phone.strip() and not PHONE_PATTERN.fullmatch(phone.strip())):
        return "Please enter a valid phone number."
    business_name = data.get("business_name", "")
    if not isinstance(business_name, str) or len(business_name.strip()) > 160:
        return "Business name cannot exceed 160 characters."
    budget = data.get("project_budget", "")
    if not isinstance(budget, str) or len(budget.strip()) > 100:
        return "Project budget cannot exceed 100 characters."
    method = data.get("preferred_contact_method", "Email")
    if not isinstance(method, str) or method not in {"Email", "Phone", "WhatsApp"} or (method in {"Phone", "WhatsApp"} and not phone.strip()):
        return "Please provide a phone number for the selected contact method."
    return None


@contact_bp.route("/api/contact", methods=["POST"])
def create_contact():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"success": False, "message": "Invalid JSON request."}), 400

    new_format = "contact_info" in data
    validation_error = validate_new_inquiry(data) if new_format else validate_legacy_inquiry(data)
    if validation_error:
        return jsonify({"success": False, "message": validation_error}), 400

    if new_format:
        contact = data["contact_info"].strip()
        is_email = bool(EMAIL_PATTERN.fullmatch(contact))
        category = data["category"].strip()
        project_type = data["project_type"].strip()
        clean_data = {
            "full_name": data["full_name"].strip(), "email": contact if is_email else None,
            "phone": None if is_email else contact, "subject": f"{category} — {project_type}"[:200],
            "message": data["requirement"].strip(), "category": category,
            "solution": project_type, "project_budget": data.get("budget", "").strip() or None,
            "preferred_contact_method": "Email" if is_email else "Phone",
        }
    else:
        category = data.get("category", data["subject"]).strip()
        solution = data.get("solution", "" if "category" in data else "General inquiry").strip()
        clean_data = {
            "full_name": data["full_name"].strip(), "email": data["email"].strip(),
            "subject": data["subject"].strip(), "message": data["message"].strip(),
            "category": category, "solution": solution, "phone": data.get("phone", "").strip() or None,
            "business_name": data.get("business_name", "").strip() or None,
            "project_budget": data.get("project_budget", "").strip() or None,
            "preferred_contact_method": data.get("preferred_contact_method", "Email"),
        }

    try:
        saved_message = save_contact_message(clean_data)
        return jsonify({"success": True, "message": "Your inquiry has been submitted successfully.", "data": saved_message}), 201
    except Exception:
        return jsonify({"success": False, "message": "Something went wrong. Please try again later."}), 500
