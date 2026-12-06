from app.schemas.auth import RegisterSchema, LoginSchema, TokenSchema
from app.schemas.trainer import TrainerCreate, TrainerResponse
from app.schemas.member import MemberCreate, MemberResponse
from app.schemas.membership import (
    MembershipPlanCreate,
    MembershipPlanResponse,
    MembershipCreate,
    MembershipResponse
)
from app.schemas.fitness_class import (
    FitnessClassCreate,
    FitnessClassResponse
)
from app.schemas.booking import BookingCreate, BookingResponse
from app.schemas.attendance import (
    AttendanceCreate,
    AttendanceResponse
)
from app.schemas.workout import (
    WorkoutPlanCreate,
    WorkoutPlanResponse
)
from app.schemas.payment import (
    PaymentCreate,
    PaymentResponse
)