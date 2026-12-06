import requests

from app.core.config import settings


def fetch_service_data(url, token):
    """
    Fetch data from another microservice.
    If a service is unavailable, return an empty list.
    """

    try:
        response = requests.get(
            url,
            headers={
                "Authorization": f"Bearer {token}"
            },
            timeout=10
        )

        response.raise_for_status()

        data = response.json()

        if isinstance(data, list):
            return data

        if isinstance(data, dict):
            if "items" in data:
                return data["items"]

            return [data]

        return []

    except (requests.RequestException, ValueError):
        return []


def get_analytics(token):

    # Fetch data from all microservices

    users = fetch_service_data(
        f"{settings.AUTH_SERVICE_URL}/users/admin",
        token
    )

    products = fetch_service_data(
        f"{settings.PRODUCT_SERVICE_URL}/products/",
        token
    )

    inventory = fetch_service_data(
        f"{settings.INVENTORY_SERVICE_URL}/inventory/",
        token
    )

    orders = fetch_service_data(
        f"{settings.ORDER_SERVICE_URL}/orders/",
        token
    )

    payments = fetch_service_data(
        f"{settings.PAYMENT_SERVICE_URL}/payments/",
        token
    )

    notifications = fetch_service_data(
        f"{settings.NOTIFICATION_SERVICE_URL}/notifications/",
        token
    )

    shipments = fetch_service_data(
        f"{settings.SHIPPING_SERVICE_URL}/shipments/",
        token
    )

    profiles = fetch_service_data(
        f"{settings.USER_SERVICE_URL}/profiles/all",
        token
    )

    # Total Users
    total_users = len(users)

    # Use profile count as a fallback if Auth data is unavailable
    if not users:
        total_users = len(profiles)

    # Total Products
    total_products = len(products)

    # Total Inventory Items
    total_inventory_items = len(inventory)

    # Total Orders
    total_orders = len(orders)

    # Order Status Summary
    order_statuses = {}

    for order in orders:
        order_status = order.get("status", "Unknown")

        order_statuses[order_status] = (
            order_statuses.get(order_status, 0) + 1
        )

    # Payment Summary
    total_revenue = 0.0
    successful_payments = 0
    failed_payments = 0
    pending_payments = 0

    for payment in payments:
        payment_status = payment.get("status", "").lower()

        if payment_status == "success":
            successful_payments += 1
            total_revenue += float(payment.get("amount", 0) or 0)

        elif payment_status == "failed":
            failed_payments += 1

        elif payment_status == "pending":
            pending_payments += 1

    # Shipment Summary
    shipment_statuses = {}

    for shipment in shipments:
        shipment_status = shipment.get("status", "Unknown")

        shipment_statuses[shipment_status] = (
            shipment_statuses.get(shipment_status, 0) + 1
        )

    # Final Analytics Response
    return {
        "overview": {
            "total_users": total_users,
            "total_products": total_products,
            "total_inventory_items": total_inventory_items,
            "total_orders": total_orders,
            "total_revenue": round(total_revenue, 2),
            "total_payments": len(payments),
            "total_shipments": len(shipments),
            "total_notifications": len(notifications)
        },

        "order_summary": {
            "total": len(orders),
            "statuses": order_statuses
        },

        "payment_summary": {
            "total_revenue": round(total_revenue, 2),
            "successful_payments": successful_payments,
            "failed_payments": failed_payments,
            "pending_payments": pending_payments
        },

        "shipment_summary": {
            "total": len(shipments),
            "statuses": shipment_statuses
        }
    }