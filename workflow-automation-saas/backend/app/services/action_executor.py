
import asyncio
from typing import Any

from app.services.email_service import send_email
from app.services.webhook_service import send_webhook


def execute_action(
    action_type: str,
    configuration: dict[str, Any],
    input_data: dict[str, Any],
) -> dict[str, Any]:

    # Log Action
    if action_type == "log":
        return {
            "action_type": "log",
            "status": "SUCCESS",
            "message": configuration.get(
                "message",
                "Workflow action executed successfully",
            ),
            "input_data": input_data,
        }

    # Email Action
    if action_type == "send_email":
        to_email = configuration.get("to_email")
        subject = configuration.get(
            "subject",
            "Workflow Automation Notification",
        )
        body = configuration.get(
            "body",
            "Your workflow has been executed successfully.",
        )

        if not to_email:
            return {
                "action_type": "send_email",
                "status": "FAILED",
                "message": "Missing required configuration: to_email",
            }

        try:
            result = asyncio.run(
                send_email(
                    to_email=to_email,
                    subject=subject,
                    body=body,
                )
            )

            return {
                "action_type": "send_email",
                "status": "SUCCESS",
                "message": result["message"],
                "to_email": to_email,
            }

        except Exception as exc:
            return {
                "action_type": "send_email",
                "status": "FAILED",
                "message": str(exc),
            }

    # Webhook Action
    if action_type == "webhook":
        url = configuration.get("url")

        if not url:
            return {
                "action_type": "webhook",
                "status": "FAILED",
                "message": "Missing required configuration: url",
            }

        method = configuration.get("method", "POST")
        payload = configuration.get("payload", input_data)

        try:
            result = asyncio.run(
                send_webhook(
                    url=url,
                    payload=payload,
                    method=method,
                )
            )

            return {
                "action_type": "webhook",
                "status": "SUCCESS",
                "message": result["message"],
                "http_status": result["http_status"],
                "response_body": result["response_body"],
            }

        except Exception as exc:
            return {
                "action_type": "webhook",
                "status": "FAILED",
                "message": str(exc),
            }

    # Unsupported Action
    return {
        "action_type": action_type,
        "status": "FAILED",
        "message": "Unsupported action type",
    }
