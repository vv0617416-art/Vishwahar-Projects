from datetime import date
from math import ceil

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query,
    status,
)
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_customer

from app.models.user import User
from app.models.service import Service
from app.models.availability_slot import (
    AvailabilitySlot,
    SlotStatus,
)
from app.models.appointment import (
    Appointment,
    AppointmentStatus,
)

from app.schemas.appointment import (
    AppointmentCreate,
    AppointmentResponse,
    AppointmentListResponse,
    AvailableSlotResponse,
)


router = APIRouter(
    prefix="/appointments",
    tags=["Appointments"],
)



def build_appointment_response(
    db: Session,
    appointment: Appointment,
):
    result = (
        db.query(
            Appointment,
            Service.name.label("service_name"),
            AvailabilitySlot.date.label("appointment_date"),
            AvailabilitySlot.start_time.label("start_time"),
            AvailabilitySlot.end_time.label("end_time"),
        )
        .join(
            Service,
            Appointment.service_id == Service.id,
        )
        .join(
            AvailabilitySlot,
            Appointment.slot_id == AvailabilitySlot.id,
        )
        .filter(
            Appointment.id == appointment.id
        )
        .first()
    )

    if not result:
        return None

    appointment_obj, service_name, appointment_date, start_time, end_time = result

    return AppointmentResponse(
        id=appointment_obj.id,
        customer_id=appointment_obj.customer_id,
        service_id=appointment_obj.service_id,
        slot_id=appointment_obj.slot_id,
        status=appointment_obj.status,
        notes=appointment_obj.notes,
        created_at=appointment_obj.created_at,
        updated_at=appointment_obj.updated_at,
        service_name=service_name,
        appointment_date=appointment_date,
        start_time=start_time,
        end_time=end_time,
    )



@router.get(
    "/slots",
    response_model=list[AvailableSlotResponse],
)
def get_available_slots(
    service_id: int,
    appointment_date: date,
    db: Session = Depends(get_db),
):
    # Past date validation
    if appointment_date < date.today():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot view slots for a past date",
        )

    # Check service
    service = (
        db.query(Service)
        .filter(
            Service.id == service_id,
            Service.is_active.is_(True),
        )
        .first()
    )

    if not service:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Service not found",
        )

    # Get available slots
    slots = (
        db.query(AvailabilitySlot)
        .filter(
            AvailabilitySlot.service_id == service_id,
            AvailabilitySlot.date == appointment_date,
            AvailabilitySlot.status == SlotStatus.AVAILABLE,
        )
        .order_by(
            AvailabilitySlot.start_time
        )
        .all()
    )

    return slots



@router.post(
    "",
    response_model=AppointmentResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_appointment(
    data: AppointmentCreate,
    db: Session = Depends(get_db),
    current_customer: User = Depends(get_current_customer),
):
  
    service = (
        db.query(Service)
        .filter(
            Service.id == data.service_id,
            Service.is_active.is_(True),
        )
        .first()
    )

    if not service:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Service not found",
        )

    
    slot = (
        db.query(AvailabilitySlot)
        .filter(
            AvailabilitySlot.id == data.slot_id,
            AvailabilitySlot.service_id == data.service_id,
        )
        .with_for_update()
        .first()
    )

    if not slot:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Availability slot not found",
        )

    
    if slot.date < date.today():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot book an appointment for a past date",
        )

 
    if slot.status != SlotStatus.AVAILABLE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Slot already booked",
        )


    appointment = Appointment(
        customer_id=current_customer.id,
        service_id=data.service_id,
        slot_id=data.slot_id,
        status=AppointmentStatus.BOOKED,
        notes=data.notes,
    )

    
    slot.status = SlotStatus.BOOKED

    db.add(appointment)
    db.commit()
    db.refresh(appointment)

    
    response = build_appointment_response(
        db,
        appointment,
    )

    return response



@router.get(
    "",
    response_model=AppointmentListResponse,
)
def get_appointments(
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_customer: User = Depends(get_current_customer),
):
    # Base query
    query = (
        db.query(Appointment)
        .filter(
            Appointment.customer_id == current_customer.id
        )
    )

    # Total count
    total = query.count()

    # Total pages
    total_pages = (
        ceil(total / limit)
        if total > 0
        else 0
    )

    # Get appointments
    appointments = (
        query
        .order_by(
            Appointment.created_at.desc()
        )
        .offset((page - 1) * limit)
        .limit(limit)
        .all()
    )

    # Build complete response items
    items = []

    for appointment in appointments:
        response = build_appointment_response(
            db,
            appointment,
        )

        if response:
            items.append(response)

    return {
        "items": items,
        "page": page,
        "limit": limit,
        "total": total,
        "total_pages": total_pages,
    }


@router.get(
    "/{appointment_id}",
    response_model=AppointmentResponse,
)
def get_appointment(
    appointment_id: int,
    db: Session = Depends(get_db),
    current_customer: User = Depends(get_current_customer),
):
    appointment = (
        db.query(Appointment)
        .filter(
            Appointment.id == appointment_id,
            Appointment.customer_id == current_customer.id,
        )
        .first()
    )

    if not appointment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Appointment not found",
        )

    response = build_appointment_response(
        db,
        appointment,
    )

    if not response:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Appointment details not found",
        )

    return response



@router.delete(
    "/{appointment_id}",
    response_model=AppointmentResponse,
)
def cancel_appointment(
    appointment_id: int,
    db: Session = Depends(get_db),
    current_customer: User = Depends(get_current_customer),
):
    appointment = (
        db.query(Appointment)
        .filter(
            Appointment.id == appointment_id,
            Appointment.customer_id == current_customer.id,
        )
        .first()
    )

    if not appointment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Appointment not found",
        )

    
    if appointment.status == AppointmentStatus.CANCELLED:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Appointment is already cancelled",
        )

    
    if appointment.status == AppointmentStatus.COMPLETED:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Completed appointment cannot be cancelled",
        )

    
    slot = (
        db.query(AvailabilitySlot)
        .filter(
            AvailabilitySlot.id == appointment.slot_id
        )
        .first()
    )

    
    appointment.status = AppointmentStatus.CANCELLED


    if slot:
        slot.status = SlotStatus.AVAILABLE

    db.commit()
    db.refresh(appointment)

    # Return complete response
    response = build_appointment_response(
        db,
        appointment,
    )

    return response