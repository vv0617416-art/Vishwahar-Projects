from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.user import User
from app.models.package import TourPackage
from app.models.booking import Booking
from app.models.traveler import Traveler
from app.models.payment import Payment
from app.models.refund import Refund
from app.models.guide import TourGuide


def get_dashboard_summary(db: Session):
    return {
        "total_users": db.query(User).count(),
        "total_packages": db.query(TourPackage).count(),
        "total_bookings": db.query(Booking).count(),
        "total_travelers": db.query(Traveler).count(),
        "total_payments": db.query(Payment).count(),
        "total_refunds": db.query(Refund).count(),
        "total_guides": db.query(TourGuide).count(),
    }


def get_revenue_summary(db: Session):
    total_revenue = (
        db.query(func.sum(Payment.amount))
        .scalar()
    ) or 0

    total_refunds = (
        db.query(func.sum(Refund.refund_amount))
        .scalar()
    ) or 0

    return {
        "total_revenue": float(total_revenue),
        "total_refunds": float(total_refunds),
        "net_revenue": float(total_revenue - total_refunds)
    }

from sqlalchemy import func


def get_booking_report(db: Session):
    total = db.query(Booking).count()

    confirmed = (
        db.query(Booking)
        .filter(Booking.booking_status == "confirmed")
        .count()
    )

    cancelled = (
        db.query(Booking)
        .filter(Booking.booking_status == "cancelled")
        .count()
    )

    return {
        "total_bookings": total,
        "confirmed_bookings": confirmed,
        "cancelled_bookings": cancelled
    }


def get_package_report(db: Session):
    reports = (
        db.query(
            TourPackage.id,
            TourPackage.title,
            func.count(Booking.id).label("total_bookings")
        )
        .outerjoin(
            Booking,
            Booking.package_id == TourPackage.id
        )
        .group_by(
            TourPackage.id,
            TourPackage.title
        )
        .all()
    )

    return [
        {
            "package_id": report.id,
            "package_title": report.title,
            "total_bookings": report.total_bookings
        }
        for report in reports
    ]