from sqlalchemy.orm import declarative_base

Base = declarative_base()

from app.models.user import User
from app.models.product import Product
from app.models.rental_order import RentalOrder
from app.models.stylist import Stylist
from app.models.stylist_availability import StylistAvailability
from app.models.consultation_booking import ConsultationBooking
from app.models.subscription import Subscription
from app.models.payment import Payment
from app.models.review import Review
from app.models.wishlist import Wishlist