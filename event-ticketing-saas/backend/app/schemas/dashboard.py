from pydantic import BaseModel




class SuperAdminDashboard(BaseModel):
    total_organizations: int
    total_users: int
    total_events: int
    total_bookings: int
    total_revenue: float




class OrganizerDashboard(BaseModel):
    my_events: int
    total_bookings: int
    tickets_sold: int
    revenue: float




class CustomerDashboard(BaseModel):
    total_bookings: int
    active_tickets: int
    used_tickets: int
    total_spent: float



class StaffDashboard(BaseModel):
    assigned_events: int
    tickets_scanned: int